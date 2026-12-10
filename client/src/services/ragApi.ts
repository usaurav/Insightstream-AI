
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const ragApi = createApi({
  reducerPath: 'ragApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://insightstream-ai-zj12.onrender.com/api/',
  }),
  endpoints: (builder) => ({
    uploadPdf: builder.mutation<{ message: string }, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: 'upload',
          method: 'POST',
          body: formData,
        };
      },
    }),

    askQuestion: builder.mutation<
      { answer: string },
      { question: string; isComplex: boolean }
    >({
      query: (body) => ({
        url: 'chat',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useUploadPdfMutation, useAskQuestionMutation } = ragApi;
