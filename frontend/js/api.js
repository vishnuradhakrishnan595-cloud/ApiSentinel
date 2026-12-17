
const API_URL = "http://127.0.0.1:5000/graphql";

async function graphqlRequest(query, variables = {}) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                query,
                variables
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();

        if (result.errors?.length) {
            throw new Error(
                result.errors.map(error => error.message).join(", ")
            );
        }

        return result.data;

    } catch (error) {
        console.error("GraphQL Error:", error);
        throw error;
    }
}

const ApiService = {
    async getDashboardStats() {
        const query = `
            query {
                dashboardStats {
                    total
                    up
                    down
                    unknown
                    averageResponseTime
                }
            }
        `;

        const data = await graphqlRequest(query);
        return data.dashboardStats;
    },

    async getEndpoints() {
        const query = `
            query {
                endpoints {
                    id
                    name
                    url
                    method
                    interval
                    enabled
                    status
                    responseTime
                    statusCode
                    lastChecked
                    createdAt
                }
            }
        `;

        const data = await graphqlRequest(query);
        return data.endpoints;
    },

    async getHistory(limit = 20) {
        const query = `
            query ($limit: Int!) {
                monitoringHistory(limit: $limit) {
                    id
                    endpointId
                    status
                    responseTime
                    statusCode
                    error
                    checkedAt
                }
            }
        `;

        const data = await graphqlRequest(query, { limit });
        return data.monitoringHistory;
    },

    async checkEndpoint(endpointId) {
        const mutation = `
            mutation ($endpointId: String!) {
                checkEndpoint(endpointId: $endpointId) {
                    id
                    status
                    responseTime
                    statusCode
                    error
                    checkedAt
                }
            }
        `;

        const data = await graphqlRequest(mutation, { endpointId });
        return data.checkEndpoint;
    },

    async deleteEndpoint(endpointId) {
        const mutation = `
            mutation ($endpointId: String!) {
                deleteEndpoint(endpointId: $endpointId)
            }
        `;

        const data = await graphqlRequest(mutation, { endpointId });
        return data.deleteEndpoint;
    }
};
