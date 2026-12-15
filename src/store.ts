import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { configureStore } from "@reduxjs/toolkit";
import {
  Top2000Api,
  type EnhancedTrack,
  type PlayedTrack,
  type Track,
} from "@assets/Top2000Api";

const api = new Top2000Api();

export const top2000 = createApi({
  reducerPath: "top2000",
  baseQuery: fakeBaseQuery(),
  endpoints: (builder) => ({
    getYear: builder.query<Track[], string>({
      queryFn: async (year) => ({ data: await api.getYear(year) }),
    }),
    getPlayed: builder.query<PlayedTrack | null, void>({
      // Without it the schedule says what is on the radio
      queryFn: async () => ({ data: await api.getPlayed().catch(() => null) }),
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

export const { useGetYearQuery, useGetSongsQuery, useGetPlayedQuery } = top2000;
