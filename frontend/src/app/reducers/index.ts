import { combineReducers } from 'redux';
import { RootState } from './state';
import { connectRouter, RouterState } from 'connected-react-router';
import { History } from 'history';
import { employeeReducer } from '../containers/Employee/reducer/employees';

export { RootState, RouterState };

export const createRootReducer = (history: History) =>
  combineReducers<RootState>({
    router: connectRouter(history) as any,
    employees: employeeReducer as any,
  });
