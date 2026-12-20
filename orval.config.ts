import 'dotenv/config'
import { defineConfig } from 'orval';
import { API_BASE_URL, API_PREFIX } from './src/utils/env-utils';

const openApiUrl = new URL(`${API_PREFIX}/open-api/json`, API_BASE_URL).toString()

// FIX Add pikud initial mock data
export default defineConfig({
  vector: {
    output: {
      mode: 'tags-split',
      target: 'src/api/',
      client: 'react-query',
      mock: {
        indexMockFiles: true,
        generators: [{ type: 'msw' }]
      },
      httpClient: 'axios',
      namingConvention: 'kebab-case',
      formatter: 'biome',
      clean: true,
      headers: true,
      schemas: {
        path: 'src/api/model',
        type: 'typescript'
      },
      override: {
        useDates: true,
        useDeprecatedOperations: false,
        useNamedParameters: true,
        preserveReadonlyRequestBodies: 'strip',
        mutator: {
          path: 'src/axios.ts',
          name: 'sendRequest'
        },
        formData: {
          path: 'src/form-data.ts',
          name: 'serializeFormData'
        },
        query: {
          usePrefetch: false,
          useInvalidate: false,
          useSetQueryData: false,
          useGetQueryData: false,

          useInfinite: false,
          useSuspenseQuery: false,
          useSuspenseInfiniteQuery: false,

          shouldExportKeys: true,
          shouldSplitQueryKey: false,
          useOperationIdAsQueryKey: false,
        }
      },
    },
    input: {
      target: openApiUrl
    }
  }
});