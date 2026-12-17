
import os

from flask import Flask, jsonify
from flask_cors import CORS
from strawberry.flask.views import GraphQLView

from schema import schema
from monitor import start_monitoring, stop_monitoring


app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024

frontend_origin = os.getenv("FRONTEND_ORIGIN", "*")

CORS(
    app,
    resources={
        r"/graphql": {
            "origins": frontend_origin
        }
    }
)


app.add_url_rule(
    "/graphql",
    view_func=GraphQLView.as_view(
        "graphql_view",
        schema=schema,
        graphql_ide="graphiql"
    ),
    methods=["GET", "POST"]
)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "name": "ApiSentinel API",
        "message": "API monitoring GraphQL backend is running.",
        "graphql_endpoint": "/graphql",
        "status": "online"
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy"
    })


if __name__ == "__main__":
    start_monitoring()

    try:
        app.run(
            host="127.0.0.1",
            port=5000,
            debug=True,
            use_reloader=False
        )
    finally:
        stop_monitoring()
