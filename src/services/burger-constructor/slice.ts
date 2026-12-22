import {
  createSelector,
  createSlice,
  nanoid,
  type PayloadAction,
} from '@reduxjs/toolkit';

import { createOrder } from '@services/order/actions';

import type { TConstructorIngredient, TIngredient } from '@utils/types';

type TBurgerConstructorState = {
  bun: TIngredient | null;
  ingredients: TConstructorIngredient[];
};

type TMovePayload = {
  fromIndex: number;
  toIndex: number;
};

const initialState: TBurgerConstructorState = {
  bun: null,
  ingredients: [],
};

const selectBun = (state: TBurgerConstructorState): TIngredient | null => state.bun;
const selectFilling = (state: TBurgerConstructorState): TConstructorIngredient[] =>
  state.ingredients;

export const burgerConstructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addIngredient: {
      reducer: (state, action: PayloadAction<TConstructorIngredient>) => {
        if (action.payload.type === 'bun') {
          state.bun = action.payload;
          return;
        }

        state.ingredients.push(action.payload);
      },
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, key: nanoid() },
      }),
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter(
        (item) => item.key !== action.payload
      );
    },
    moveIngredient: (state, action: PayloadAction<TMovePayload>) => {
      const { fromIndex, toIndex } = action.payload;
      const [moved] = state.ingredients.splice(fromIndex, 1);

      if (moved) {
        state.ingredients.splice(toIndex, 0, moved);
      }
    },
  },
  selectors: {
    selectConstructorBun: selectBun,
    selectConstructorIngredients: selectFilling,
    selectIngredientCounts: createSelector(
      [selectBun, selectFilling],
      (bun, filling) => {
        const counts: Record<string, number> = {};

        if (bun) {
          counts[bun._id] = 2;
        }

        filling.forEach((item) => {
          counts[item._id] = (counts[item._id] ?? 0) + 1;
        });

        return counts;
      }
    ),
    selectTotalPrice: createSelector([selectBun, selectFilling], (bun, filling) =>
      filling.reduce((sum, item) => sum + item.price, bun ? bun.price * 2 : 0)
    ),
    selectOrderIngredientIds: createSelector(
      [selectBun, selectFilling],
      (bun, filling) =>
        bun ? [bun._id, ...filling.map((item) => item._id), bun._id] : []
    ),
  },
  extraReducers: (builder) => {
    builder.addCase(createOrder.fulfilled, () => initialState);
  },
});

export const { addIngredient, removeIngredient, moveIngredient } =
  burgerConstructorSlice.actions;
export const {
  selectConstructorBun,
  selectConstructorIngredients,
  selectIngredientCounts,
  selectTotalPrice,
  selectOrderIngredientIds,
} = burgerConstructorSlice.selectors;
