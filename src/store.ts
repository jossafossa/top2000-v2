import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { configureStore } from "@reduxjs/toolkit";
import { Top2000Api, Track, EnhancedTrack } from "@assets/Top2000Api";

const api = new Top2000Api();

export const top2000 = createApi({
  reducerPath: "top2000",
  baseQuery: fakeBaseQuery(),
  endpoints: (builder) => ({
    getYear: builder.query<Track[], string>({
      queryFn: async (year) => ({ data: await api.getYear(year) }),
    }),
    getSongs: builder.query<EnhancedTrack[], string[]>({
      queryFn: async (years) => ({ data: await api.getSongs(years) }),
    }),
  }),
});

export const store = configureStore({
  reducer: {
    [top2000.reducerPath]: top2000.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(top2000.middleware),
});

export const { useGetYearQuery, useGetSongsQuery } = top2000;
