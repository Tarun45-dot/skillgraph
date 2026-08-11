const neo4j = require('neo4j-driver');
require('dotenv').config();

const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(process.env.COGNODB_USER, process.env.COGNODB_PASSWORD)
);

async function seed() {
  const session = driver.session();
  try {
    console.log("Cleaning database...");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("Seeding graph nodes and relationships...");
    
    const seedCypher = `
      // Skills
      CREATE (py:Skill {id: 's1', name: 'Python', category: 'Language'})
      CREATE (graph:Skill {id: 's2', name: 'Graph Databases', category: 'Database'})
      CREATE (cypher:Skill {id: 's3', name: 'Cypher Query Language', category: 'Database'})
      CREATE (ml:Skill {id: 's4', name: 'Machine Learning', category: 'AI'})
      CREATE (llm:Skill {id: 's5', name: 'LLM Architectures', category: 'AI'})

      // Prerequisites (Multi-hop dependencies)
      CREATE (graph)-[:REQUIRES]->(py)
      CREATE (cypher)-[:REQUIRES]->(graph)
      CREATE (ml)-[:REQUIRES]->(py)
      CREATE (llm)-[:REQUIRES]->(ml)

      // Target Roles
      CREATE (r1:Role {id: 'r1', title: 'AI Graph Engineer', department: 'Engineering'})
      CREATE (r1)-[:NEEDS_SKILL]->(llm)
      CREATE (r1)-[:NEEDS_SKILL]->(cypher)

      // People
      CREATE (p1:Person {id: 'p1', name: 'Alex Rivera', title: 'Junior Dev'})
      CREATE (p1)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(py)
    `;

    await session.run(seedCypher);
    console.log("Graph Seed Complete!");
  } catch (err) {
    console.error("Error seeding graph:", err);
  } finally {
    await session.close();
    await driver.close();
  }
}

seed();