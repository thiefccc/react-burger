import { createAsyncThunk } from '@reduxjs/toolkit';

import { postOrder } from '@utils/api';

export const createOrder = createAsyncThunk('order/create', postOrder);
