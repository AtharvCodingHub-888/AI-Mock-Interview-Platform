import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from "./schema";
import { logger } from "./logger";

let realDrizzleDb;
const queryCache = new Map();
const inFlightDbQueries = new Map();
const DB_CACHE_TTL_MS = 3000;

const invalidateDbCache = (tableName) => {
  for (const key of queryCache.keys()) {
    if (key.startsWith(tableName || "")) {
      queryCache.delete(key);
    }
  }
};

function getRawDb() {
  if (realDrizzleDb) return realDrizzleDb;
  const dbUrl = process.env.NEXT_PUBLIC_DRIZZLE_DB_URL || process.env.DATABASE_URL;
  if (dbUrl) {
    try {
      const sql = neon(dbUrl);
      realDrizzleDb = drizzle(sql, { schema });
      return realDrizzleDb;
    } catch (e) {
      console.warn("Neon DB init error, using fallback store:", e);
    }
  }

  const memoryStore = {};

  const getStorage = (key) => {
    if (typeof window !== "undefined") {
      try {
        return JSON.parse(localStorage.getItem(key) || "[]");
      } catch (e) {
        return [];
      }
    }
    return memoryStore[key] || [];
  };

  const setStorage = (key, val) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(val));
    } else {
      memoryStore[key] = val;
    }
  };

  realDrizzleDb = {
    select: () => ({
      from: (table) => {
        const tableName = table?.dbName || "MockInterview";
        const isUserAns = tableName === "userAnswer";
        const storageKey = isUserAns ? "ai_user_answers" : "ai_mock_interviews";

        let currentCondition = null;

        const filterData = (data, condition) => {
          if (!condition) return data;
          let targetVal = condition?.val ?? condition?.right?.value ?? condition?.value ?? condition?.right;
          if (typeof targetVal === 'object' && targetVal !== null && 'value' in targetVal) {
            targetVal = targetVal.value;
          }
          if (targetVal === undefined || targetVal === null) return data;

          return data.filter(item =>
            String(item.mockId) === String(targetVal) ||
            String(item.mockIdRef) === String(targetVal) ||
            String(item.createdBy) === String(targetVal) ||
            String(item.userEmail) === String(targetVal) ||
            String(item.id) === String(targetVal)
          );
        };

        const getResults = () => {
          const data = getStorage(storageKey);
          return filterData(data, currentCondition);
        };

        const builder = {
          where: (condition) => {
            currentCondition = condition;
            return builder;
          },
          orderBy: () => builder,
          then: (onFulfilled, onRejected) => Promise.resolve(getResults()).then(onFulfilled, onRejected),
          catch: (onRejected) => Promise.resolve(getResults()).catch(onRejected)
        };

        return builder;
      }
    }),
    insert: (table) => ({
      values: (val) => {
        const tableName = table?.dbName || "MockInterview";
        const isUserAns = tableName === "userAnswer";
        const storageKey = isUserAns ? "ai_user_answers" : "ai_mock_interviews";
        const existing = getStorage(storageKey);
        const newItem = { id: existing.length + 1, ...val };
        existing.unshift(newItem);
        setStorage(storageKey, existing);

        const result = [newItem];
        return {
          returning: () => Promise.resolve(result),
          then: (onFulfilled, onRejected) => Promise.resolve(result).then(onFulfilled, onRejected),
          catch: (onRejected) => Promise.resolve(result).catch(onRejected)
        };
      }
    })
  };

  return realDrizzleDb;
}

// Optimized DB Wrapper with Query Caching, Request Deduplication & Logging
export const db = {
  select: (...args) => {
    const rawDb = getRawDb();
    const selection = rawDb.select(...args);

    return {
      from: (table) => {
        let queryObj = selection.from(table);
        const tableName = table?.dbName || table?._?.name || "MockInterview";

        let conditionVal = "";
        let isWhereSet = false;

        const executeQueryWithOptimization = async () => {
          const cacheKey = `${tableName}:${conditionVal}`;

          // Check 1: Query Cache Hit
          const cached = queryCache.get(cacheKey);
          if (cached && Date.now() - cached.timestamp < DB_CACHE_TTL_MS) {
            logger.log("DB", "CACHE_HIT", {
              summary: `DB Cache hit for table '${tableName}' (${cached.data.length} rows)`,
            });
            return cached.data;
          }

          // Check 2: In-Flight Request Deduplication
          if (inFlightDbQueries.has(cacheKey)) {
            logger.log("DB", "DEDUPLICATED", {
              summary: `Joined in-flight DB query for '${cacheKey}'`,
            });
            return inFlightDbQueries.get(cacheKey);
          }

          const startTime = Date.now();
          const queryPromise = Promise.resolve(queryObj)
            .then((result) => {
              const durationMs = Date.now() - startTime;
              logger.log("DB", "SUCCESS", {
                summary: `DB Query fetched ${result?.length || 0} rows from '${tableName}'`,
                durationMs,
              });
              queryCache.set(cacheKey, { data: result, timestamp: Date.now() });
              return result;
            })
            .catch((err) => {
              logger.log("DB", "ERROR", { summary: `DB Query failed on '${tableName}': ${err?.message}` });
              throw err;
            })
            .finally(() => {
              inFlightDbQueries.delete(cacheKey);
            });

          inFlightDbQueries.set(cacheKey, queryPromise);
          return queryPromise;
        };

        const builder = {
          where: (cond) => {
            if (typeof queryObj.where === "function") {
              queryObj = queryObj.where(cond);
            }
            try {
              conditionVal = JSON.stringify(cond) || String(cond);
            } catch (e) {
              conditionVal = String(cond);
            }
            isWhereSet = true;
            return builder;
          },
          orderBy: (...orderArgs) => {
            if (typeof queryObj.orderBy === "function") {
              queryObj = queryObj.orderBy(...orderArgs);
            }
            return builder;
          },
          then: (onFulfilled, onRejected) => {
            return executeQueryWithOptimization().then(onFulfilled, onRejected);
          },
          catch: (onRejected) => {
            return executeQueryWithOptimization().catch(onRejected);
          }
        };

        return builder;
      }
    };
  },

  insert: (table) => {
    const tableName = table?.dbName || table?._?.name || "MockInterview";
    invalidateDbCache(tableName);

    const rawDb = getRawDb();
    const inserter = rawDb.insert(table);

    return {
      values: (val) => {
        logger.log("DB", "INSERT", { summary: `Inserting record into '${tableName}'` });
        return inserter.values(val);
      }
    };
  }
};
