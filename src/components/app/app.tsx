import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { AppHeader } from '@components/app-header/app-header';
import { BurgerConstructor } from '@components/burger-constructor/burger-constructor';
import { BurgerIngredients } from '@components/burger-ingredients/burger-ingredients';
import { IngredientDetails } from '@components/ingredient-details/ingredient-details';
import { Modal } from '@components/modal/modal';
import { OrderDetails } from '@components/order-details/order-details';
import {
  clearCurrentIngredient,
  selectCurrentIngredient,
} from '@services/current-ingredient/slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import { fetchIngredients } from '@services/ingredients/actions';
import {
  selectIngredientsError,
  selectIngredientsLoading,
} from '@services/ingredients/slice';
import { clearOrder, selectOrder } from '@services/order/slice';

import styles from './app.module.css';

export const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(selectIngredientsLoading);
  const error = useAppSelector(selectIngredientsError);
  const currentIngredient = useAppSelector(selectCurrentIngredient);
  const order = useAppSelector(selectOrder);

  useEffect(() => {
    void dispatch(fetchIngredients());
  }, [dispatch]);

  const closeIngredientModal = useCallback((): void => {
    dispatch(clearCurrentIngredient());
  }, [dispatch]);

  const closeOrderModal = useCallback((): void => {
    dispatch(clearOrder());
  }, [dispatch]);

  if (isLoading) {
    return (
      <div className={styles.app}>
        <Preloader />
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <AppHeader />
      <h1 className={`${styles.title} text text_type_main-large mt-10 mb-5 pl-5`}>
        Соберите бургер
      </h1>
      <main className={`${styles.main} pl-5 pr-5`}>
        {error ? (
          <p className="text text_type_main-medium">{error}</p>
        ) : (
          <DndProvider backend={HTML5Backend}>
            <BurgerIngredients />
            <BurgerConstructor />
          </DndProvider>
        )}
      </main>
      {currentIngredient && (
        <Modal title="Детали ингредиента" onClose={closeIngredientModal}>
          <IngredientDetails ingredient={currentIngredient} />
        </Modal>
      )}
      {order && (
        <Modal onClose={closeOrderModal}>
          <OrderDetails orderNumber={order.number} />
        </Modal>
      )}
    </div>
  );
};

export default App;
