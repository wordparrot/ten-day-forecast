import type { FoundryClientConfig } from "./FoundryClient";

const gulfportConfig: FoundryClientConfig = {
    url: 'https://alec-test.usw-17.palantirfoundry.com/api/v2/sqlQueries/execute',
    statusUrl: 'https://alec-test.usw-17.palantirfoundry.com/api/v2/sqlQueries/{queryId}/getStatus',
    resultsUrl: 'https://alec-test.usw-17.palantirfoundry.com/api/v2/sqlQueries/{queryId}/getResults',
    // Don't store in repository
    bearerToken: "eyJwbG50ciI6IkxOVk1kUE5WTkxhZy8zMEVISzVzdEE9PSIsImFsZyI6IkVTMjU2In0.eyJqdGkiOiJyZE5NZUFsV1N3R1hicjFCSE5URU5BPT0iLCJzdWIiOiJDYU13N1ltWVFaZVQwNTcwRnAxNUh3PT0iLCJleHAiOjE3ODUwNDE5OTksIm9yZyI6IlFiM1IvVVB3UUhDbEtWd2ZmWXdGQ1E9PSJ9.Dm3DzikKlCJBn_sFDd68xj56NbZ2pxzn1UZf5JUwkeIy9awTMfQCBWRuLEaPlTIRPfYLSCEnplZP_9HpPqUyxw",
    rid: 'ri.foundry.main.dataset.f2111b4c-c2c0-4e7e-9923-94a914ec925c',
    query: "SELECT * FROM `ri.foundry.main.dataset.f2111b4c-c2c0-4e7e-9923-94a914ec925c` ORDER BY date DESC LIMIT 1"
};

export {
    gulfportConfig,
}

