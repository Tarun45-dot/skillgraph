"use strict";

/*
 * SkillGraph frontend controller
 *
 * This file handles:
 * 1. CognoDB connection status
 * 2. Graph loading
 * 3. Graph refresh
 * 4. Skill gap analysis
 * 5. Displaying API results
 */


/* =========================================
   Global Variables
========================================= */

let networkInstance = null;


/* =========================================
   Small Helper
========================================= */

function getElement(id) {
    return document.getElementById(id);
}


/* =========================================
   Database Health Check
========================================= */

async function checkHealth() {

    const status = getElement("status");

    if (!status) {
        return;
    }

    try {

        const response = await fetch(
            "/api/health",
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error(
                "Health check failed with status " +
                response.status
            );
        }

        const data = await response.json();

        if (data.status === "connected") {

            status.className =
                "status connected";

            status.innerHTML =
                '<span class="status-dot"></span>' +
                '<span>CognoDB Connected</span>';

        } else {

            showDisconnectedStatus();

        }

    } catch (error) {

        console.error(
            "Health check error:",
            error
        );

        showDisconnectedStatus();

    }
}


/* =========================================
   Disconnected Status
========================================= */

function showDisconnectedStatus() {

    const status = getElement("status");

    if (!status) {
        return;
    }

    status.className =
        "status disconnected";

    status.innerHTML =
        '<span class="status-dot"></span>' +
        '<span>Database Disconnected</span>';
}


/* =========================================
   Load Graph
========================================= */

async function loadInteractiveGraph() {

    const container =
        getElement("network");

    const loader =
        getElement("graphLoader");

    const refreshButton =
        getElement("refreshBtn");


    if (!container) {
        console.error(
            "Network container was not found."
        );

        return;
    }


    try {

        if (loader) {

            loader.classList.remove(
                "hidden"
            );

            loader.textContent =
                "Loading graph...";
        }


        if (refreshButton) {

            refreshButton.disabled = true;

            refreshButton.textContent =
                "Refreshing...";
        }


        const response = await fetch(
            "/api/graph",
            {
                method: "GET",
                cache: "no-store"
            }
        );


        if (!response.ok) {

            throw new Error(
                "Graph API returned status " +
                response.status
            );

        }


        const relationships =
            await response.json();


        if (!Array.isArray(relationships)) {

            throw new Error(
                "Graph API returned invalid data."
            );

        }


        /*
         * Map used to prevent duplicate nodes.
         */

        const nodesMap = new Map();

        const edges = [];


        /*
         * Convert API relationships into
         * Vis.js nodes and edges.
         */

        relationships.forEach(
            function (item) {

                const sourceLabel =
                    item.sourceName ||
                    item.sourceTitle ||
                    item.sourceId;


                const targetLabel =
                    item.targetName ||
                    item.targetTitle ||
                    item.targetId;


                /*
                 * Add source node.
                 */

                if (!nodesMap.has(
                    item.sourceId
                )) {

                    nodesMap.set(
                        item.sourceId,
                        {
                            id: item.sourceId,

                            label: sourceLabel,

                            type: item.sourceType
                        }
                    );

                }


                /*
                 * Add target node.
                 */

                if (!nodesMap.has(
                    item.targetId
                )) {

                    nodesMap.set(
                        item.targetId,
                        {
                            id: item.targetId,

                            label: targetLabel,

                            type: item.targetType
                        }
                    );

                }


                /*
                 * Add relationship.
                 */

                edges.push(
                    {
                        from: item.sourceId,

                        to: item.targetId,

                        label: item.relationship,

                        arrows: "to",

                        color: {
                            color: "#475569",

                            highlight: "#818cf8"
                        },

                        font: {
                            color: "#94a3b8",

                            size: 10,

                            strokeWidth: 0
                        },

                        smooth: {
                            enabled: true,

                            type: "curvedCW"
                        }
                    }
                );

            }
        );


        /*
         * Convert node map to array.
         */

        const nodes =
            Array.from(
                nodesMap.values()
            ).map(
                function (node) {

                    let shape = "dot";

                    let background =
                        "#38bdf8";


                    /*
                     * Person node.
                     */

                    if (
                        node.type === "Person"
                    ) {

                        shape = "diamond";

                        background =
                            "#34d399";

                    }


                    /*
                     * Role node.
                     */

                    if (
                        node.type === "Role"
                    ) {

                        shape = "box";

                        background =
                            "#a78bfa";

                    }


                    /*
                     * Skill node.
                     */

                    if (
                        node.type === "Skill"
                    ) {

                        shape = "dot";

                        background =
                            "#38bdf8";

                    }


                    return {

                        id: node.id,

                        label: node.label,

                        shape: shape,

                        size: 23,

                        borderWidth: 2,

                        color: {

                            background:
                                background,

                            border:
                                "#1e293b",

                            highlight: {

                                background:
                                    "#6366f1",

                                border:
                                    "#ffffff"

                            }

                        },

                        font: {

                            color:
                                "#f8fafc",

                            size: 13

                        }

                    };

                }
            );


        /*
         * Update graph statistics.
         */

        const nodeCount =
            getElement("nodeCount");

        const relationshipCount =
            getElement(
                "relationshipCount"
            );


        if (nodeCount) {

            nodeCount.textContent =
                nodes.length +
                " Nodes";

        }


        if (relationshipCount) {

            relationshipCount.textContent =
                edges.length +
                " Relationships";

        }


        /*
         * Make sure Vis.js is available.
         */

        if (
            typeof vis === "undefined"
        ) {

            throw new Error(
                "Vis.js could not be loaded."
            );

        }


        /*
         * Destroy old graph before
         * creating a new one.
         */

        if (networkInstance) {

            networkInstance.destroy();

            networkInstance = null;

        }


        /*
         * Create Vis.js data.
         */

        const data = {

            nodes:
                new vis.DataSet(nodes),

            edges:
                new vis.DataSet(edges)

        };


        /*
         * Graph options.
         */

        const options = {

            autoResize: true,

            physics: {

                enabled: true,

                stabilization: {

                    enabled: true,

                    iterations: 150,

                    updateInterval: 25

                },

                barnesHut: {

                    gravitationalConstant:
                        -2500,

                    centralGravity:
                        0.25,

                    springLength:
                        150,

                    springConstant:
                        0.04,

                    damping:
                        0.09

                }

            },


            interaction: {

                hover: true,

                dragNodes: true,

                dragView: true,

                zoomView: true,

                navigationButtons: true,

                keyboard: true

            },


            nodes: {

                shadow: {

                    enabled: true,

                    size: 8,

                    x: 0,

                    y: 3

                }

            },


            edges: {

                width: 1.5,

                selectionWidth: 3,

                arrows: {

                    to: {

                        enabled: true,

                        scaleFactor: 0.7

                    }

                }

            }

        };


        /*
         * Create graph.
         */

        networkInstance =
            new vis.Network(
                container,
                data,
                options
            );


        /*
         * Hide loading overlay once
         * graph is ready.
         */

        if (loader) {

            loader.classList.add(
                "hidden"
            );

        }


    } catch (error) {

        console.error(
            "Graph loading error:",
            error
        );


        if (loader) {

            loader.classList.remove(
                "hidden"
            );

            loader.textContent =
                "Unable to load graph. Check the server.";

        }

    } finally {

        if (refreshButton) {

            refreshButton.disabled =
                false;

            refreshButton.textContent =
                "Refresh Graph";

        }

    }

}


/* =========================================
   Skill Gap Analysis
========================================= */

async function runSkillGapAnalysis() {

    const button =
        getElement("analyzeBtn");

    const buttonText =
        getElement("analyzeText");

    const loading =
        getElement("loading");

    const errorBox =
        getElement("error");

    const results =
        getElement("gapResults");


    if (
        !button ||
        !results
    ) {

        console.error(
            "Skill gap UI elements are missing."
        );

        return;

    }


    /*
     * Reset previous error.
     */

    if (errorBox) {

        errorBox.classList.add(
            "hidden"
        );

        errorBox.textContent = "";

    }


    /*
     * Disable button while query runs.
     */

    button.disabled = true;


    if (buttonText) {

        buttonText.textContent =
            "Analyzing...";

    }


    if (loading) {

        loading.classList.remove(
            "hidden"
        );

    }


    try {

        /*
         * Call the backend API.
         */

        const response = await fetch(
            "/api/skill-gap/p1/r1",
            {
                method: "GET",
                cache: "no-store"
            }
        );


        if (!response.ok) {

            throw new Error(
                "Skill gap API returned status " +
                response.status
            );

        }


        const data =
            await response.json();


        console.log(
            "Skill gap result:",
            data
        );


        /*
         * Remove old results.
         */

        results.innerHTML = "";


        /*
         * Check result.
         */

        if (
            !data.gapAnalysis ||
            !Array.isArray(
                data.gapAnalysis
            ) ||
            data.gapAnalysis.length === 0
        ) {

            results.innerHTML =
                '<div class="empty-message">' +
                "No missing skills detected." +
                "</div>";

            return;

        }


        /*
         * Create one card for each
         * missing skill.
         */

        data.gapAnalysis.forEach(
            function (gap) {

                const missingSkill =
                    gap.missingSkill ||
                    gap.MissingSkill ||
                    "Unknown skill";


                const prerequisites =
                    Array.isArray(
                        gap.prerequisites
                    )
                        ? gap.prerequisites
                        : [];


                /*
                 * Create card.
                 */

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "gap-card";


                /*
                 * Create heading.
                 */

                const missingLabel =
                    document.createElement(
                        "div"
                    );

                missingLabel.className =
                    "missing-label";

                missingLabel.textContent =
                    "Missing Skill";


                /*
                 * Create skill title.
                 */

                const title =
                    document.createElement(
                        "h3"
                    );

                title.textContent =
                    missingSkill;


                /*
                 * Create prerequisite title.
                 */

                const prerequisiteTitle =
                    document.createElement(
                        "div"
                    );

                prerequisiteTitle.className =
                    "prerequisite-title";

                prerequisiteTitle.textContent =
                    "Multi-Hop Prerequisites:";


                /*
                 * Create prerequisite container.
                 */

                const prerequisiteContainer =
                    document.createElement(
                        "div"
                    );

                prerequisiteContainer.className =
                    "prerequisites";


                /*
                 * Add prerequisite tags.
                 */

                if (
                    prerequisites.length === 0
                ) {

                    const none =
                        document.createElement(
                            "span"
                        );

                    none.className =
                        "skill-tag";

                    none.textContent =
                        "None";

                    prerequisiteContainer
                        .appendChild(none);

                } else {

                    prerequisites.forEach(
                        function (skill) {

                            if (!skill) {
                                return;
                            }


                            const tag =
                                document.createElement(
                                    "span"
                                );

                            tag.className =
                                "skill-tag";

                            tag.textContent =
                                skill;


                            prerequisiteContainer
                                .appendChild(
                                    tag
                                );

                        }
                    );

                }


                /*
                 * Put everything into card.
                 */

                card.appendChild(
                    missingLabel
                );

                card.appendChild(
                    title
                );

                card.appendChild(
                    prerequisiteTitle
                );

                card.appendChild(
                    prerequisiteContainer
                );


                /*
                 * Add card to results.
                 */

                results.appendChild(
                    card
                );

            }
        );


    } catch (error) {

        console.error(
            "Skill gap analysis error:",
            error
        );


        if (errorBox) {

            errorBox.textContent =
                "Analysis failed: " +
                error.message;

            errorBox.classList.remove(
                "hidden"
            );

        }


        results.innerHTML =
            '<div class="empty-message">' +
            "Unable to complete skill gap analysis." +
            "</div>";


    } finally {

        /*
         * Restore button.
         */

        button.disabled = false;


        if (buttonText) {

            buttonText.textContent =
                "Analyze Skill Gap";

        }


        if (loading) {

            loading.classList.add(
                "hidden"
            );

        }

    }

}


/* =========================================
   Event Setup
========================================= */

function setupEvents() {

    const analyzeButton =
        getElement("analyzeBtn");

    const refreshButton =
        getElement("refreshBtn");


    /*
     * Analyze button.
     */

    if (analyzeButton) {

        analyzeButton.addEventListener(
            "click",
            runSkillGapAnalysis
        );

    } else {

        console.error(
            "Analyze button not found."
        );

    }


    /*
     * Refresh button.
     */

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            loadInteractiveGraph
        );

    } else {

        console.error(
            "Refresh button not found."
        );

    }

}


/* =========================================
   Start Application
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "SkillGraph frontend started."
        );


        setupEvents();

        checkHealth();

        loadInteractiveGraph();

    }
);