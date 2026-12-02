import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const ragApi = createApi({
  reducerPath: 'ragApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (builder) => ({
    // Mutation for handling FormData PDF uploads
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
    // Mutation for chatting with automatic model selection
    askQuestion: builder.mutation<{ answer: string }, { question: string; isComplex: boolean }>({
      query: (body) => ({
        url: 'chat',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useUploadPdfMutation, useAskQuestionMutation } = ragApi;