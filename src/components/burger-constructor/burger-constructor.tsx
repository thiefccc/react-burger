import {
  Button,
  ConstructorElement,
  CurrencyIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { useCallback } from 'react';
import { useDrop } from 'react-dnd';

import { ConstructorIngredient } from '@components/constructor-ingredient/constructor-ingredient';
import {
  addIngredient,
  selectConstructorBun,
  selectConstructorIngredients,
  selectOrderIngredientIds,
  selectTotalPrice,
} from '@services/burger-constructor/slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import { createOrder } from '@services/order/actions';
import { selectOrderError, selectOrderLoading } from '@services/order/slice';
import { DND_TYPES } from '@utils/constants';

import type { TIngredient } from '@utils/types';

import styles from './burger-constructor.module.css';

type TBunPosition = 'top' | 'bottom';

type TDropState = {
  canDrop: boolean;
  isOver: boolean;
};

const BUN_POSITION_LABELS: Record<TBunPosition, string> = {
  top: 'верх',
  bottom: 'низ',
};

const getPlaceholderClassName = (
  { canDrop, isOver }: TDropState,
  positionClassName: string
): string => {
  const classNames = [styles.placeholder, positionClassName];

  if (canDrop) {
    classNames.push(styles.placeholder_available);
  }

  if (canDrop && isOver) {
    classNames.push(styles.placeholder_hovered);
  }

  return classNames.join(' ');
};

const useIngredientDrop = (
  isAcceptable: (ingredient: TIngredient) => boolean
): [TDropState, ReturnType<typeof useDrop>[1]] => {
  const dispatch = useAppDispatch();

  return useDrop<TIngredient, void, TDropState>(
    () => ({
      accept: DND_TYPES.ingredient,
      canDrop: (ingredient) => isAcceptable(ingredient),
      drop: (ingredient): void => {
        dispatch(addIngredient(ingredient));
      },
      collect: (monitor): TDropState => ({
        canDrop: monitor.canDrop(),
        isOver: monitor.isOver(),
      }),
    }),
    [dispatch, isAcceptable]
  );
};

const isBun = (ingredient: TIngredient): boolean => ingredient.type === 'bun';
const isFilling = (ingredient: TIngredient): boolean => ingredient.type !== 'bun';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const bun = useAppSelector(selectConstructorBun);
  const filling = useAppSelector(selectConstructorIngredients);
  const totalPrice = useAppSelector(selectTotalPrice);
  const orderIngredientIds = useAppSelector(selectOrderIngredientIds);
  const isOrderLoading = useAppSelector(selectOrderLoading);
  const orderError = useAppSelector(selectOrderError);

  const [topBunDropState, topBunDropRef] = useIngredientDrop(isBun);
  const [bottomBunDropState, bottomBunDropRef] = useIngredientDrop(isBun);
  const [fillingDropState, fillingDropRef] = useIngredientDrop(isFilling);

  const handleOrderClick = useCallback((): void => {
    if (orderIngredientIds.length === 0) {
      return;
    }

    void dispatch(createOrder(orderIngredientIds));
  }, [dispatch, orderIngredientIds]);

  const renderBun = (
    position: TBunPosition,
    dropState: TDropState,
    dropRef: ReturnType<typeof useDrop>[1]
  ): React.JSX.Element => (
    <div
      ref={(node) => {
        dropRef(node);
      }}
      className={position === 'top' ? 'ml-8 mb-4' : 'ml-8 mt-4'}
    >
      {bun ? (
        <ConstructorElement
          type={position}
          isLocked
          text={`${bun.name} (${BUN_POSITION_LABELS[position]})`}
          price={bun.price}
          thumbnail={bun.image}
        />
      ) : (
        <div
          className={getPlaceholderClassName(
            dropState,
            position === 'top' ? styles.placeholder_top : styles.placeholder_bottom
          )}
        >
          <p className="text text_type_main-default">Выберите булки</p>
        </div>
      )}
    </div>
  );

  return (
    <section className={`${styles.burger_constructor} pb-5`}>
      {renderBun('top', topBunDropState, topBunDropRef)}
      <div
        ref={(node) => {
          fillingDropRef(node);
        }}
        className={styles.filling}
      >
        {filling.length > 0 ? (
          <ul
            className={`${styles.scroll} ${styles.list} ${
              fillingDropState.canDrop ? styles.list_available : ''
            } custom-scroll pr-2`}
          >
            {filling.map((item, index) => (
              <ConstructorIngredient key={item.key} ingredient={item} index={index} />
            ))}
          </ul>
        ) : (
          <div className="ml-8">
            <div
              className={getPlaceholderClassName(
                fillingDropState,
                styles.placeholder_middle
              )}
            >
              <p className="text text_type_main-default">Выберите начинку</p>
            </div>
          </div>
        )}
      </div>
      {renderBun('bottom', bottomBunDropState, bottomBunDropRef)}
      <div className={`${styles.total} mt-10`}>
        <span className="text text_type_digits-medium mr-2">{totalPrice}</span>
        <CurrencyIcon type="primary" />
        <Button
          htmlType="button"
          type="primary"
          size="large"
          extraClass="ml-10"
          disabled={!bun || isOrderLoading}
          onClick={handleOrderClick}
        >
          {isOrderLoading ? 'Оформляем...' : 'Оформить заказ'}
        </Button>
      </div>
      {orderError && (
        <p className={`${styles.error} text text_type_main-default mt-4`}>
          {orderError}
        </p>
      )}
    </section>
  );
};
