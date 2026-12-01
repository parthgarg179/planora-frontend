/**
 * api.js — every data call the pages make goes through here.
 *
 * This copy has no backend: all calls are answered in the browser by
 * services/mock/mockApi.js, using sample data saved in localStorage.
 * Field names are snake_case (the shape the original FastAPI backend used).
 */
import * as api from './mock/mockApi.js';

export { api };
