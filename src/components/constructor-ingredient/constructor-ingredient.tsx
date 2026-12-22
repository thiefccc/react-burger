import {
  ConstructorElement,
  DragIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

import { moveIngredient, removeIngredient } from '@services/burger-constructor/slice';
import { useAppDispatch } from '@services/hooks';
import { DND_TYPES } from '@utils/constants';

import type { TConstructorIngredient } from '@utils/types';

import styles from './constructor-ingredient.module.css';

type TConstructorIngredientProps = {
  ingredient: TConstructorIngredient;
  index: number;
};

type TDragItem = {
  key: string;
  index: number;
  originalIndex: number;
};

export const ConstructorIngredient = ({
  ingredient,
  index,
}: TConstructorIngredientProps): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const itemRef = useRef<HTMLLIElement>(null);

  const [{ isDragging }, dragRef] = useDrag(
    () => ({
      type: DND_TYPES.constructorIngredient,
      item: (): TDragItem => ({ key: ingredient.key, index, originalIndex: index }),
      collect: (monitor): { isDragging: boolean } => ({
        isDragging: monitor.isDragging(),
      }),
      end: (item, monitor): void => {
        // сброс вне конструктора - убираем элемент назад
        if (!monitor.didDrop() && item.index !== item.originalIndex) {
          dispatch(
            moveIngredient({ fromIndex: item.index, toIndex: item.originalIndex })
          );
        }
      },
    }),
    [ingredient.key, index, dispatch]
  );

  const [, dropRef] = useDrop<TDragItem>(
    () => ({
      accept: DND_TYPES.constructorIngredient,
      hover: (item, monitor): void => {
        const node = itemRef.current;

        if (!node || item.index === index) {
          return;
        }

        const rect = node.getBoundingClientRect();
        const middleY = (rect.bottom - rect.top) / 2;
        const offset = monitor.getClientOffset();

        if (!offset) {
          return;
        }

        const pointerY = offset.y - rect.top;

        // только если курсор пересёк середину, тогда перемещаем
        if (item.index < index && pointerY < middleY) {
          return;
        }

        if (item.index > index && pointerY > middleY) {
          return;
        }

        dispatch(moveIngredient({ fromIndex: item.index, toIndex: index }));
        item.index = index;
      },
    }),
    [index, dispatch]
  );

  dragRef(dropRef(itemRef));

  return (
    <li
      ref={itemRef}
      className={`${styles.item} ${isDragging ? styles.dragging : ''} mb-4`}
    >
      <DragIcon type="primary" className={styles.handle} />
      <ConstructorElement
        extraClass="ml-2"
        text={ingredient.name}
        price={ingredient.price}
        thumbnail={ingredient.image}
        handleClose={() => dispatch(removeIngredient(ingredient.key))}
      />
    </li>
  );
};
