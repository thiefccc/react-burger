import { Tab } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useMemo, useRef, useState } from 'react';

import { IngredientCard } from '@components/ingredient-card/ingredient-card';
import { selectIngredientCounts } from '@services/burger-constructor/slice';
import { setCurrentIngredient } from '@services/current-ingredient/slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import { selectIngredients } from '@services/ingredients/slice';

import type { TIngredient, TIngredientType } from '@utils/types';

import styles from './burger-ingredients.module.css';

const CATEGORIES: { type: TIngredientType; title: string }[] = [
  { type: 'bun', title: 'Булки' },
  { type: 'sauce', title: 'Соусы' },
  { type: 'main', title: 'Начинки' },
];

// TODO разобраться с лапша-компонентом
export const BurgerIngredients = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const ingredients = useAppSelector(selectIngredients);
  const counts = useAppSelector(selectIngredientCounts);

  const [currentTab, setCurrentTab] = useState<TIngredientType>('bun');
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRefs = useRef<Record<TIngredientType, HTMLHeadingElement | null>>({
    bun: null,
    sauce: null,
    main: null,
  });

  const groupedIngredients = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        ...category,
        items: ingredients.filter((item) => item.type === category.type),
      })),
    [ingredients]
  );

  const handleIngredientClick = useCallback(
    (ingredient: TIngredient): void => {
      dispatch(setCurrentIngredient(ingredient));
    },
    [dispatch]
  );

  const handleTabClick = useCallback((value: string): void => {
    const type = value as TIngredientType;
    setCurrentTab(type);
    headingRefs.current[type]?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleScroll = useCallback((): void => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const containerTop = container.getBoundingClientRect().top;
    let closestType: TIngredientType = 'bun';
    let minDistance = Number.POSITIVE_INFINITY;

    CATEGORIES.forEach(({ type }) => {
      const heading = headingRefs.current[type];

      if (!heading) {
        return;
      }

      const distance = Math.abs(heading.getBoundingClientRect().top - containerTop);

      if (distance < minDistance) {
        minDistance = distance;
        closestType = type;
      }
    });

    setCurrentTab(closestType);
  }, []);

  return (
    <section className={styles.burger_ingredients}>
      <nav>
        <div className={styles.menu}>
          {CATEGORIES.map(({ type, title }) => (
            <Tab
              key={type}
              value={type}
              active={currentTab === type}
              onClick={handleTabClick}
            >
              {title}
            </Tab>
          ))}
        </div>
      </nav>
      <div
        className={`${styles.scroll} custom-scroll`}
        ref={containerRef}
        onScroll={handleScroll}
      >
        {groupedIngredients.map(({ type, title, items }) => (
          <section key={type} className={type === 'main' ? 'pb-10' : undefined}>
            <h2
              ref={(node) => {
                headingRefs.current[type] = node;
              }}
              className="text text_type_main-medium mt-10 mb-6"
            >
              {title}
            </h2>
            <ul className={styles.list}>
              {items.map((ingredient) => (
                <IngredientCard
                  key={ingredient._id}
                  ingredient={ingredient}
                  count={counts[ingredient._id] ?? 0}
                  onClick={handleIngredientClick}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
};
