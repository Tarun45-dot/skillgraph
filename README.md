# SkillGraph Navigator

SkillGraph Navigator is a graph-based career skill gap analysis application built using CognoDB, Node.js, Express.js, the official Neo4j JavaScript driver, and Vis.js. The application helps identify the skills a person is missing for a target career role and explores the prerequisite relationships between those skills.

## Project Overview

SkillGraph represents people, career roles, and skills as connected graph nodes.

The current example contains:

- Person: Alex Rivera
- Current Skill: Python
- Target Role: AI Graph Engineer
- Required Skills:
  - Cypher Query Language
  - LLM Architectures

The graph also contains prerequisite relationships:

Cypher Query Language
        |
     REQUIRES
        ↓
Graph Databases
        |
     REQUIRES
        ↓
Python

and:

LLM Architectures
        |
     REQUIRES
        ↓
Machine Learning
        |
     REQUIRES
        ↓
Python

The application uses graph traversal to identify missing skills and their prerequisites.

## Use Case

The purpose of SkillGraph is to help a learner understand the difference between their current skills and the skills required for a target career.

For example, Alex Rivera currently has:

Python

The target role, AI Graph Engineer, requires:

Cypher Query Language
LLM Architectures

Therefore, the application identifies these as missing skills.

The application then follows the prerequisite relationships to determine the skills connected to those missing skills.

For example:

Cypher Query Language
        ↓
Graph Databases
        ↓
Python

and:

LLM Architectures
        ↓
Machine Learning
        ↓
Python

Because Alex already has Python, the application can show the remaining skill dependencies that are relevant to the career target.

## Why a Graph Database?

The important information in SkillGraph is based on relationships between entities.

The application needs to answer questions such as:

- What skills does a career role require?
- What skills does a person already have?
- Which required skills are missing?
- What skills are prerequisites for a missing skill?
- What prerequisites exist multiple levels deep?

These questions naturally involve graph traversal.

The data is modeled as:

Person
   |
   | HAS_SKILL
   ↓
Skill

Role
   |
   | NEEDS_SKILL
   ↓
Skill

Skill
   |
   | REQUIRES
   ↓
Skill

A relational database could store the same information, but multi-level prerequisite relationships would require multiple joins and additional relationship tables.

With a graph database, these relationships can be traversed directly using Cypher.

For example:

(targetSkill)-[:REQUIRES*1..3]->(prereq:Skill)

This allows the application to find prerequisite skills from one to three relationship hops away.

This makes the graph structure a natural fit for career skill dependency analysis.

## Data Model

SkillGraph contains three main node types.

### Person

Represents a learner.

Example:

Person
id: p1
name: Alex Rivera
title: Junior Dev

### Role

Represents the career role that the learner wants to achieve.

Example:

Role
id: r1
title: AI Graph Engineer

### Skill

Represents an individual skill.

Example skills:

Python
Graph Databases
Cypher Query Language
Machine Learning
LLM Architectures

## Relationships

The application uses three relationship types.

### HAS_SKILL

Connects a person to a skill they already possess.

Person
   |
   | HAS_SKILL
   ↓
Skill

Example:

(Alex Rivera)-[:HAS_SKILL]->(Python)

### NEEDS_SKILL

Connects a career role to a skill required for that role.

Role
   |
   | NEEDS_SKILL
   ↓
Skill

Example:

(AI Graph Engineer)-[:NEEDS_SKILL]->(Cypher Query Language)

### REQUIRES

Connects a skill to another skill that acts as its prerequisite.

Skill
   |
   | REQUIRES
   ↓
Skill

Examples:

Cypher Query Language
        |
     REQUIRES
        ↓
Graph Databases

Graph Databases
        |
     REQUIRES
        ↓
Python

## Current Graph

The current graph can be represented as:

                         AI Graph Engineer
                                |
                         NEEDS_SKILL
                         /            \
                        ↓              ↓
             Cypher Query Language   LLM Architectures
                        |              |
                    REQUIRES        REQUIRES
                        |              |
                        ↓              ↓
                Graph Databases   Machine Learning
                        |              |
                    REQUIRES        REQUIRES
                        |              |
                        +------→ Python ←------+
                                  ↑
                                  |
                              HAS_SKILL
                                  |
                             Alex Rivera

## Seed Data

The project contains a seed.js script that creates the example graph in CognoDB.

The seed data contains:

### Person

p1
Alex Rivera
Junior Dev

### Role

r1
AI Graph Engineer

### Skills

s1 - Python
s2 - Graph Databases
s3 - Cypher Query Language
s4 - Machine Learning
s5 - LLM Architectures

### Relationships

(p1)-[:HAS_SKILL]->(s1)

(r1)-[:NEEDS_SKILL]->(s3)
(r1)-[:NEEDS_SKILL]->(s5)

(s2)-[:REQUIRES]->(s1)
(s3)-[:REQUIRES]->(s2)

(s4)-[:REQUIRES]->(s1)
(s5)-[:REQUIRES]->(s4)

## Technology Stack

### Backend

- Node.js
- Express.js
- JavaScript
- Neo4j JavaScript Driver
- dotenv
- CORS

### Database

- CognoDB Cloud
- openCypher
- Bolt protocol

### Frontend

- HTML
- CSS
- JavaScript
- Vis.js Network

## Project Structure

skillgraph/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── skill-gap.png
│   └── interactive-graph.png
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── seed.js
├── server.js
└── README.md

## Environment Configuration

Database credentials are loaded from environment variables.

Create a .env file in the project root:

COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=your_password
PORT=5000

The actual CognoDB password must never be placed inside the source code or README.

The .env file should be excluded from Git using .gitignore.

Example .gitignore:

node_modules/
.env

## Installation

Clone the repository and enter the project directory:

cd skillgraph

Install the project dependencies:

npm install

## CognoDB Database Setup

Create a CognoDB Cloud instance and obtain the database connection information.

The CognoDB connection URI follows this format:

bolt+s://<instance-id>.databases.cognodb.cloud

The database username is:

cognodb

Store the connection details in the .env file.

Example:

COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=your_password
PORT=5000

## Loading the Database

After configuring the .env file, run:

node seed.js

The seed script creates:

- Person nodes
- Role nodes
- Skill nodes
- HAS_SKILL relationships
- NEEDS_SKILL relationships
- REQUIRES relationships

The script uses the official Neo4j JavaScript driver to connect to CognoDB.

## Running the Application

Start the backend server:

node server.js

The application will run at:

http://localhost:5000

Open this address in a browser.

When the database connection is working, the dashboard displays:

CognoDB Connected

## API Endpoints

### 1. Database Health Check

GET /api/health

Example response:

{
  "status": "connected",
  "database": "CognoDB"
}

This endpoint checks whether the application can successfully connect to CognoDB.

### 2. Full Graph

GET /api/graph

This endpoint retrieves the graph relationships used by the interactive graph visualization.

The response contains:

- Source ID
- Source type
- Source name/title
- Target ID
- Target type
- Target name/title
- Relationship type

Example graph relationships include:

Graph Databases → Python
Cypher Query Language → Graph Databases
Machine Learning → Python
LLM Architectures → Machine Learning
AI Graph Engineer → Cypher Query Language
AI Graph Engineer → LLM Architectures
Alex Rivera → Python

### 3. Skill Gap Analysis

GET /api/skill-gap/:personId/:roleId

Example:

GET /api/skill-gap/p1/r1

This endpoint determines which skills required by the selected role are missing from the selected person and then finds their prerequisite skills.

The current example returns:

{
  "personId": "p1",
  "roleId": "r1",
  "gapAnalysis": [
    {
      "missingSkill": "Cypher Query Language",
      "prerequisites": [
        "Graph Databases",
        "Python"
      ]
    },
    {
      "missingSkill": "LLM Architectures",
      "prerequisites": [
        "Machine Learning",
        "Python"
      ]
    }
  ]
}

## Main Cypher Queries

### Finding Role Requirements

The application first finds the skills required by the selected role.

MATCH (r:Role {id: $roleId})
      -[:NEEDS_SKILL]->
      (targetSkill:Skill)

The $roleId value is supplied as a query parameter.

This identifies the skills associated with the target career role.

### Finding Existing Skills

The application finds the skills already owned by the selected person.

OPTIONAL MATCH
    (p:Person {id: $personId})
      -[:HAS_SKILL]->
      (currentSkill:Skill)

The $personId value is supplied as a query parameter.

This identifies the person's existing skills.

### Finding Missing Skills

The application compares the role requirements with the person's existing skills.

Conceptually:

WHERE NOT targetSkill IN ownedSkills

This removes skills that the person already possesses and identifies the remaining career skill gaps.

## Multi-Hop Prerequisite Traversal

The main graph traversal is:

OPTIONAL MATCH
    (targetSkill)-[:REQUIRES*1..3]->(prereq:Skill)

This follows the REQUIRES relationship from a missing skill for one to three hops.

For example:

Cypher Query Language
        |
     REQUIRES
        ↓
Graph Databases
        |
     REQUIRES
        ↓
Python

This is a two-hop traversal.

Similarly:

LLM Architectures
        |
     REQUIRES
        ↓
Machine Learning
        |
     REQUIRES
        ↓
Python

This demonstrates multi-hop relationship traversal in the graph.

## Returning the Results

The application returns each missing skill together with its prerequisite skills.

Conceptually:

RETURN
    targetSkill.name AS MissingSkill,
    collect(DISTINCT prereq.name) AS Prerequisites

The result is converted to JSON by the backend and displayed by the frontend.

## Parameterized Queries

The application uses parameterized Cypher queries instead of concatenating user values directly into query strings.

For example:

MATCH (p:Person {id: $personId})

and:

MATCH (r:Role {id: $roleId})

This keeps the database queries structured and avoids constructing Cypher strings directly from user input.

## Application Features

### CognoDB Connection Status

The dashboard displays the current CognoDB connection status.

When the database is reachable, the interface displays:

CognoDB Connected

If the database cannot be reached, the application displays a disconnected state.

### Skill Gap Analysis

The user can click:

Analyze Skill Gap

The frontend sends a request to:

/api/skill-gap/p1/r1

The application then displays:

- Missing skills
- Prerequisite skills
- Multi-hop prerequisite relationships

For the current seed data, the missing skills are:

Cypher Query Language
LLM Architectures

with prerequisite paths:

Cypher Query Language
    ↓
Graph Databases
    ↓
Python

and:

LLM Architectures
    ↓
Machine Learning
    ↓
Python

### Interactive Skill Graph

The frontend retrieves graph data from:

/api/graph

and renders the nodes and relationships using Vis.js.

The graph allows the user to visually explore:

- Person
- Role
- Skills
- HAS_SKILL
- NEEDS_SKILL
- REQUIRES

### Graph Refresh

The dashboard contains a:

Refresh Graph

button.

The button retrieves the latest graph information from the backend and redraws the Vis.js network.

### Loading States

The frontend provides loading feedback when:

- The graph is being loaded
- The graph is being refreshed
- Skill gap analysis is running

During skill gap analysis, the button changes to a loading state while the database query is being executed.

### Error Handling

The backend handles database errors and closes database sessions after requests.

The frontend also handles API failures and displays appropriate error messages.

The /api/health endpoint provides a simple way to verify database connectivity.

## Screenshots

The following screenshots demonstrate the main functionality of SkillGraph Navigator.

### SkillGraph Dashboard

The main dashboard displays the target person, target career role, acquired skill, graph size, CognoDB connection status, Skill Gap Analysis section, and interactive graph area.

### Skill Gap Analysis

The Skill Gap Analysis feature identifies missing skills for the target career role and displays their multi-hop prerequisites.

### Interactive Skill Graph

The interactive graph visualizes people, roles, skills, and their relationships using the Vis.js network visualization.

## Security

Database credentials are loaded from environment variables.

Sensitive credentials are not hard-coded into the application.

The .env file is excluded from Git using .gitignore.

Never commit the actual CognoDB password to GitHub.

Example:

.env
node_modules/

## Architecture

The application follows a simple architecture:

                    ┌──────────────────────┐
                    │      Browser         │
                    │                      │
                    │ HTML / CSS / JS      │
                    │ Vis.js               │
                    └──────────┬───────────┘
                               │
                               │ HTTP
                               ↓
                    ┌──────────────────────┐
                    │   Express Server     │
                    │                      │
                    │ server.js            │
                    │ REST API             │
                    └──────────┬───────────┘
                               │
                               │ Neo4j Driver
                               ↓
                    ┌──────────────────────┐
                    │      CognoDB         │
                    │                      │
                    │ Person               │
                    │ Role                 │
                    │ Skill                │
                    │ Relationships        │
                    └──────────────────────┘

## End-to-End Flow

The application works in the following sequence:

1. User opens SkillGraph
          ↓
2. Frontend checks /api/health
          ↓
3. Backend checks CognoDB
          ↓
4. Frontend requests /api/graph
          ↓
5. Vis.js renders the graph
          ↓
6. User clicks "Analyze Skill Gap"
          ↓
7. Frontend requests /api/skill-gap/p1/r1
          ↓
8. Backend executes parameterized Cypher
          ↓
9. CognoDB performs multi-hop traversal
          ↓
10. Backend returns missing skills
          ↓
11. Frontend displays missing skills
    and prerequisite skills

## Example Skill Gap

For:

Person:
Alex Rivera

Current Skill:
Python

Target Role:
AI Graph Engineer

The application identifies:

Missing Skill:
Cypher Query Language

Prerequisites:
Graph Databases
Python

and:

Missing Skill:
LLM Architectures

Prerequisites:
Machine Learning
Python

This demonstrates how the application uses connected graph relationships rather than treating each skill as an isolated record.

## Future Improvements

Possible future improvements include:

- Support for multiple people
- Support for multiple career roles
- User-selectable target roles
- Adding more skills and prerequisite levels
- Skill recommendations
- Progress tracking
- Authentication
- Hosted deployment
- More advanced graph filtering and search