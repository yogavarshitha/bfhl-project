const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ==================== VALIDATION FUNCTIONS ====================

/**
 * Validates a single edge entry in the format "X->Y"
 * @param {string} entry - The entry to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function isValidEntry(entry) {
  // Check if entry is a string
  if (typeof entry !== 'string') return false;

  // Trim whitespace
  const trimmed = entry.trim();

  // Check for empty string
  if (trimmed.length === 0) return false;

  // Check format: must be exactly 4 characters (X->Y)
  if (trimmed.length !== 4) return false;

  // Check for arrow format
  if (trimmed[1] !== '-' || trimmed[2] !== '>') return false;

  // Check if X and Y are single uppercase letters A-Z
  const X = trimmed[0];
  const Y = trimmed[3];

  const isXValid = /^[A-Z]$/.test(X);
  const isYValid = /^[A-Z]$/.test(Y);

  // X cannot equal Y (self-loop)
  if (X === Y) return false;

  return isXValid && isYValid;
}

/**
 * Validates all input entries
 * @param {array} entries - Array of entries to validate
 * @returns {object} - { validEntries: array, invalidEntries: array }
 */
function validateInput(entries) {
  const validEntries = [];
  const invalidEntries = [];

  if (!Array.isArray(entries)) {
    return { validEntries: [], invalidEntries: entries };
  }

  entries.forEach(entry => {
    const trimmed = typeof entry === 'string' ? entry.trim() : entry;
    if (isValidEntry(trimmed)) {
      validEntries.push(trimmed);
    } else {
      invalidEntries.push(typeof entry === 'string' ? entry : String(entry));
    }
  });

  return { validEntries, invalidEntries };
}

// ==================== DUPLICATE REMOVAL ====================

/**
 * Removes duplicate edges, keeping the first occurrence
 * @param {array} entries - Array of validated entries
 * @returns {object} - { uniqueEntries: array, duplicates: array }
 */
function removeDuplicates(entries) {
  const uniqueEntries = [];
  const duplicates = [];
  const seen = new Set();
  const duplicatesSeen = new Set(); // O(1) lookup instead of O(n) includes()

  entries.forEach(entry => {
    if (seen.has(entry)) {
      // Only add to duplicates if not already added
      if (!duplicatesSeen.has(entry)) {
        duplicates.push(entry);
        duplicatesSeen.add(entry);
      }
    } else {
      seen.add(entry);
      uniqueEntries.push(entry);
    }
  });

  return { uniqueEntries, duplicates };
}

// ==================== GRAPH BUILDING ====================

/**
 * Builds a parent-child graph from edges
 * Multiple parents → keep only the first parent
 * @param {array} edges - Array of unique edges in "X->Y" format
 * @returns {object} - Graph structure { parent: [children] }
 */
function buildGraph(edges) {
  const graph = {};
  const parentMap = {}; // Track first parent for each node

  edges.forEach(edge => {
    const [parent, child] = edge.split('->');

    // FIRST-PARENT RULE: If child already has a parent, skip this edge entirely
    if (parentMap[child]) {
      // Still add parent to graph if new, but don't add the edge
      if (!graph[parent]) {
        graph[parent] = [];
      }
      return; // Skip adding this child to parent's list
    }

    // Initialize parent in graph if not exists
    if (!graph[parent]) {
      graph[parent] = [];
    }

    // Add child to parent's children list
    if (!graph[parent].includes(child)) {
      graph[parent].push(child);
    }

    // Keep track of first parent for each child
    parentMap[child] = parent;
  });

  return { graph, parentMap };
}

// ==================== CYCLE DETECTION ====================

/**
 * Detects if a cycle exists in the graph using DFS with recursion stack
 * @param {object} graph - The graph structure
 * @returns {boolean} - True if cycle detected, false otherwise
 */
function detectCycle(graph) {
  const visited = new Set();
  const recursionStack = new Set();

  /**
   * DFS helper function
   * @param {string} node - Current node
   * @returns {boolean} - True if cycle found
   */
  function hasCycleDFS(node) {
    visited.add(node);
    recursionStack.add(node);

    // Visit all children
    if (graph[node]) {
      for (const child of graph[node]) {
        if (!visited.has(child)) {
          if (hasCycleDFS(child)) {
            return true;
          }
        } else if (recursionStack.has(child)) {
          // Back edge found → cycle exists
          return true;
        }
      }
    }

    recursionStack.delete(node);
    return false;
  }

  // Check all nodes in graph
  for (const node in graph) {
    if (!visited.has(node)) {
      if (hasCycleDFS(node)) {
        return true;
      }
    }
  }

  return false;
}

// ==================== ROOT FINDING ====================

/**
 * Finds root nodes (nodes with no parent)
 * If cycle detected, returns lexicographically smallest node
 * @param {object} graph - The graph structure
 * @param {object} parentMap - Map of children to their first parent
 * @param {boolean} hasCycle - Whether cycle exists
 * @returns {array} - Array of root nodes
 */
function findRoots(graph, parentMap, hasCycle) {
  if (hasCycle) {
    // Return lexicographically smallest node from all nodes
    const allNodes = new Set([...Object.keys(graph), ...Object.keys(parentMap)]);
    return [Array.from(allNodes).sort()[0]];
  }

  // Find nodes with no parent
  const allNodes = new Set(Object.keys(graph));
  for (const child of Object.keys(parentMap)) {
    allNodes.add(child);
  }

  const roots = [];
  for (const node of allNodes) {
    if (!parentMap[node]) {
      roots.push(node);
    }
  }

  return roots.length > 0 ? roots : [Array.from(allNodes).sort()[0]];
}

// ==================== TREE BUILDING ====================

/**
 * Builds a nested tree structure from a root node
 * @param {string} root - The root node
 * @param {object} graph - The graph structure
 * @returns {object} - Nested tree structure
 */
function buildTree(root, graph) {
  const tree = {};

  /**
   * Recursive DFS to build tree
   * @param {string} node - Current node
   * @param {object} currentNode - Current position in tree
   */
  function buildTreeDFS(node, currentNode) {
    currentNode[node] = {};

    if (graph[node]) {
      for (const child of graph[node]) {
        buildTreeDFS(child, currentNode[node]);
      }
    }
  }

  buildTreeDFS(root, tree);
  return tree;
}

// ==================== DEPTH CALCULATION ====================

/**
 * Calculates the maximum depth (longest root-to-leaf path)
 * @param {object} tree - The tree structure
 * @returns {number} - The depth (node count)
 */
function calculateDepth(tree) {
  /**
   * Recursive DFS to find max depth
   * @param {object} node - Current node
   * @returns {number} - Depth from this node
   */
  function findMaxDepth(node) {
    const keys = Object.keys(node);

    // Empty object means no children (leaf node), so return 0
    if (keys.length === 0) {
      return 0; // No more nodes below
    }

    let maxChildDepth = 0;
    for (const key of keys) {
      const childDepth = findMaxDepth(node[key]);
      maxChildDepth = Math.max(maxChildDepth, childDepth);
    }

    // Return 1 (for current node) + max depth of children
    return 1 + maxChildDepth;
  }

  return findMaxDepth(tree);
}

// ==================== MAIN ENDPOINT ====================

/**
 * POST /bfhl endpoint
 * Processes graph data and returns hierarchies with cycle detection
 */
app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;

    // Validate input
    const { validEntries, invalidEntries } = validateInput(data);

    // Remove duplicates
    const { uniqueEntries, duplicates } = removeDuplicates(validEntries);

    // Build graph
    const { graph, parentMap } = buildGraph(uniqueEntries);

    // Detect cycle
    const hasCycle = detectCycle(graph);

    // Find roots
    const roots = findRoots(graph, parentMap, hasCycle);

    // Build response
    const hierarchies = [];
    let largestTree = null;
    let largestDepth = 0;
    let largestRoot = null;

    roots.forEach(root => {
      if (hasCycle) {
        // CYCLE DETECTED: Return ONLY root, tree (empty), has_cycle
        // IMPORTANT: DO NOT include depth field for cycles
        hierarchies.push({
          root,
          tree: {},
          has_cycle: true
        });
      } else {
        // NORMAL TREE: Build tree and calculate depth
        const tree = buildTree(root, graph);
        const depth = calculateDepth(tree);

        // IMPORTANT: DO NOT include has_cycle field for normal trees
        hierarchies.push({
          root,
          tree,
          depth
        });

        // Track largest tree by depth
        if (depth > largestDepth || (depth === largestDepth && (!largestRoot || root < largestRoot))) {
          largestDepth = depth;
          largestTree = tree;
          largestRoot = root;
        }
      }
    });

    // Sort hierarchies by root (lexicographically)
    hierarchies.sort((a, b) => a.root.localeCompare(b.root));

    // Build summary
    const summary = {
      total_trees: roots.length,
      total_cycles: hasCycle ? 1 : 0,
      largest_tree_root: largestRoot || (roots.length > 0 ? roots[0] : null)
    };

    // Response
    const response = {
      user_id: "YogaVarshitha_24042026",
      email_id: "yoga.varshitha@example.com",
      college_roll_number: "RA2011003020002",
      hierarchies: hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicates,
      summary: summary
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error processing request:', error);
    res.status(400).json({
      error: 'Invalid request',
      message: error.message
    });
  }
});

// ==================== HEALTH CHECK ====================

/**
 * GET / endpoint for health check
 */
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'BFHL API is running',
    endpoint: 'POST /bfhl',
    version: '1.0.0'
  });
});

// ==================== SERVER START ====================

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 POST /bfhl - Process graph data`);
  console.log(`✅ GET / - Health check`);
});

module.exports = app;
