const express = require("express");
const neo4j = require("neo4j-driver");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Connect to CognoDB
const driver = neo4j.driver(
    process.env.COGNODB_URI,
    neo4j.auth.basic(
        process.env.COGNODB_USER,
        process.env.COGNODB_PASSWORD
    )
);

// Check database connection
app.get("/api/health", async (req, res) => {
    const session = driver.session();

    try {
        await session.run("RETURN 1");

        res.json({
            status: "connected",
            database: "CognoDB"
        });
    } catch (err) {
        console.error("Health check error:", err.message);

        res.status(503).json({
            status: "disconnected",
            error: "Database unreachable"
        });
    } finally {
        await session.close();
    }
});

// Get all nodes and relationships
app.get("/api/graph", async (req, res) => {
    const session = driver.session();

    try {
        const result = await session.run(`
            MATCH (n)-[r]->(m)
            RETURN
                n.id AS sourceId,
                labels(n)[0] AS sourceType,
                n.name AS sourceName,
                n.title AS sourceTitle,

                m.id AS targetId,
                labels(m)[0] AS targetType,
                m.name AS targetName,
                m.title AS targetTitle,

                type(r) AS relationship
        `);

        const graph = result.records.map((record) => record.toObject());

        res.json(graph);
    } catch (err) {
        console.error("Graph query error:", err.message);

        res.status(500).json({
            error: "Failed to fetch graph data"
        });
    } finally {
        await session.close();
    }
});

// Find missing skills and their prerequisites
app.get("/api/skill-gap/:personId/:roleId", async (req, res) => {
    const { personId, roleId } = req.params;

    const session = driver.session();

    const query = `
        MATCH (role:Role {id: $roleId})
              -[:NEEDS_SKILL]->
              (required:Skill)

        OPTIONAL MATCH
            (person:Person {id: $personId})
              -[:HAS_SKILL]->
              (owned:Skill)

        WITH
            required,
            collect(owned) AS ownedSkills

        WHERE NOT required IN ownedSkills

        OPTIONAL MATCH
            (required)-[:REQUIRES*1..3]->(prerequisite:Skill)

        RETURN
            required.name AS missingSkill,
            collect(DISTINCT prerequisite.name) AS prerequisites
    `;

    try {
        const result = await session.run(query, {
            personId,
            roleId
        });

        const gapAnalysis = result.records.map((record) => ({
            missingSkill: record.get("missingSkill"),
            prerequisites: record.get("prerequisites")
        }));

        res.json({
            personId,
            roleId,
            gapAnalysis
        });
    } catch (err) {
        console.error("Skill gap error:", err.message);

        res.status(500).json({
            error: "Failed to perform skill gap analysis"
        });
    } finally {
        await session.close();
    }
});

// Start the application
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`SkillGraph Server running on http://localhost:${PORT}`);
});

// Close the database connection when the server is stopped
process.on("SIGINT", async () => {
    console.log("\nClosing database connection...");

    await driver.close();
    server.close(() => {
        process.exit(0);
    });
});