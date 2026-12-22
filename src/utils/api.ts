import { BURGER_API_URL } from '@utils/constants';

import type { TIngredient, TOrder } from '@utils/types';

type TServerResponse = {
  success: boolean;
  message?: string;
};

type TIngredientsResponse = TServerResponse & {
  data: TIngredient[];
};

type TOrderResponse = TServerResponse & {
  name: string;
  order: {
    number: number;
  };
};

const checkResponse = async <T extends TServerResponse>(
  response: Response
): Promise<T> => {
  if (!response.ok) {
    throw new Error(`Ошибка ${response.status}`);
  }

  const result = (await response.json()) as T;

  if (!result.success) {
    throw new Error(result.message ?? 'Сервер вернул ошибку');
  }

  return result;
};

export const getIngredients = (): Promise<TIngredient[]> => {
  return fetch(`${BURGER_API_URL}/api/ingredients`)
    .then((response) => checkResponse<TIngredientsResponse>(response))
    .then((result) => result.data);
};

export const postOrder = (ingredientIds: string[]): Promise<TOrder> => {
  return fetch(`${BURGER_API_URL}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ingredients: ingredientIds }),
  })
    .then((response) => checkResponse<TOrderResponse>(response))
    .then((result) => ({ name: result.name, number: result.order.number }));
};
