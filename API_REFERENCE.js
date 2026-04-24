/**
 * ============================================================
 * BFHL REST API - FUNCTION REFERENCE
 * ============================================================
 * 
 * Complete function documentation for developers
 */

// ============================================================
// 1. validateInput(entries)
// ============================================================

/**
 * Validates all input entries against X->Y format
 * 
 * The validation process:
 * 1. Checks if data is an array
 * 2. Iterates through each entry
 * 3. Trims whitespace from strings
 * 4. Validates against regex pattern and rules
 * 5. Separates valid and invalid entries
 * 
 * @param {array} entries - Array of entries to validate
 * 
 * @returns {object} Object with structure:
 *   {
 *     validEntries: [array of valid entries],
 *     invalidEntries: [array of invalid entries]
 *   }
 * 
 * @example
 * const result = validateInput(['A->B', 'hello', 'C->D']);
 * // Returns:
 * // {
 * //   validEntries: ['A->B', 'C->D'],
 * //   invalidEntries: ['hello']
 * // }
 * 
 * Rules enforced:
 * - Format: X->Y (exactly 4 characters)
 * - X: Single uppercase letter [A-Z]
 * - Y: Single uppercase letter [A-Z]
 * - X ≠ Y (no self-loops)
 * - Whitespace trimmed before validation
 */

// ============================================================
// 2. isValidEntry(entry)
// ============================================================

/**
 * Validates a single entry
 * 
 * @param {string} entry - Single entry to validate
 * 
 * @returns {boolean} true if valid, false otherwise
 * 
 * @private
 * 
 * Validation steps:
 * 1. Must be string type
 * 2. After trim, must not be empty
 * 3. Must be exactly 4 characters: X->Y
 * 4. Characters at positions 1,2 must be "->"
 * 5. Character at position 0 must be [A-Z]
 * 6. Character at position 3 must be [A-Z]
 * 7. Position 0 ≠ Position 3 (no self-loops)
 * 
 * @example
 * isValidEntry("A->B")      // true
 * isValidEntry("hello")     // false
 * isValidEntry("A->A")      // false
 * isValidEntry("  A->B  ")  // true (trimmed)
 */

// ============================================================
// 3. removeDuplicates(entries)
// ============================================================

/**
 * Removes duplicate edges, keeping only the first occurrence
 * 
 * Algorithm: Single pass with Set for O(n) performance
 * 
 * @param {array} entries - Array of validated entries
 * 
 * @returns {object} Object with structure:
 *   {
 *     uniqueEntries: [array of unique entries],
 *     duplicates: [array of duplicate entries]
 *   }
 * 
 * @example
 * const result = removeDuplicates(['A->B', 'A->B', 'B->C']);
 * // Returns:
 * // {
 * //   uniqueEntries: ['A->B', 'B->C'],
 * //   duplicates: ['A->B']
 * // }
 * 
 * Notes:
 * - Maintains order of first occurrence
 * - Each duplicate appears once in duplicates array
 * - Time: O(n), Space: O(n)
 */

// ============================================================
// 4. buildGraph(edges)
// ============================================================

/**
 * Builds graph structure from unique edges
 * 
 * Creates adjacency list: parent -> [children]
 * Implements first-parent rule: if node gets multiple parents,
 * only first parent is kept, others are ignored
 * 
 * @param {array} edges - Array of unique edges (X->Y format)
 * 
 * @returns {object} Object with structure:
 *   {
 *     graph: {
 *       parent1: [child1, child2],
 *       parent2: [child3],
 *       ...
 *     },
 *     parentMap: {
 *       child1: parent1,
 *       child2: parent1,
 *       child3: parent2,
 *       ...
 *     }
 *   }
 * 
 * @example
 * const result = buildGraph(['A->B', 'A->C', 'B->D']);
 * // Returns:
 * // {
 * //   graph: {
 * //     "A": ["B", "C"],
 * //     "B": ["D"]
 * //   },
 * //   parentMap: {
 * //     "B": "A",
 * //     "C": "A",
 * //     "D": "B"
 * //   }
 * // }
 * 
 * First-parent rule example:
 * Input: ['A->C', 'B->C', 'C->D']
 * - C gets two parents: A (first) and B (ignored)
 * - C's parent in parentMap: A
 * 
 * Time: O(n), Space: O(n)
 */

// ============================================================
// 5. detectCycle(graph)
// ============================================================

/**
 * Detects if graph contains any cycle using DFS
 * 
 * Algorithm: DFS with recursion stack
 * - visited: Tracks all nodes ever seen
 * - recursionStack: Tracks current DFS path
 * - Back edge (node in stack) indicates cycle
 * 
 * @param {object} graph - Adjacency list from buildGraph()
 * 
 * @returns {boolean} true if cycle found, false otherwise
 * 
 * @example
 * // No cycle
 * const result = detectCycle({A: [B], B: [C]});
 * // Returns: false
 * 
 * // With cycle
 * const result = detectCycle({A: [B], B: [C], C: [A]});
 * // Returns: true
 * 
 * Time: O(V + E) where V=vertices, E=edges
 * Space: O(V)
 * 
 * How it works:
 * 1. For each unvisited node, start DFS
 * 2. Mark as visited and add to recursion stack
 * 3. For each child:
 *    - If unvisited, recurse
 *    - If in recursion stack, CYCLE FOUND (back edge)
 * 4. Remove from stack on backtrack
 */

// ============================================================
// 6. findRoots(graph, parentMap, hasCycle)
// ============================================================

/**
 * Finds all root nodes (nodes with no parent)
 * 
 * If cycle detected:
 * - Returns array with single element: lexicographically smallest node
 * 
 * If no cycle:
 * - Returns array of all nodes with no incoming edges
 * 
 * @param {object} graph - Adjacency list
 * @param {object} parentMap - Node to parent mapping
 * @param {boolean} hasCycle - Whether cycle exists
 * 
 * @returns {array} Array of root node(s)
 * 
 * @example
 * // DAG (no cycle)
 * const result = findRoots(
 *   {A: [B], B: [C]},
 *   {B: A, C: B},
 *   false
 * );
 * // Returns: [A]
 * 
 * // With cycle
 * const result = findRoots(
 *   {A: [B], B: [C], C: [A]},
 *   {B: A, C: B, A: C},
 *   true
 * );
 * // Returns: [A] (lexicographically first)
 * 
 * // Multiple roots
 * const result = findRoots(
 *   {A: [B], C: [D]},
 *   {B: A, D: C},
 *   false
 * );
 * // Returns: [A, C]
 * 
 * Time: O(n), Space: O(n)
 */

// ============================================================
// 7. buildTree(root, graph)
// ============================================================

/**
 * Builds nested JSON tree structure from root
 * 
 * Recursively creates tree where:
 * - Each node becomes a key in parent object
 * - Node's value is object containing children
 * - Leaf nodes have empty object {}
 * 
 * @param {string} root - Root node to start from
 * @param {object} graph - Adjacency list
 * 
 * @returns {object} Nested tree structure
 * 
 * @example
 * const tree = buildTree('A', {
 *   A: [B, C],
 *   B: [D],
 *   C: [],
 *   D: []
 * });
 * // Returns:
 * // {
 * //   A: {
 * //     B: {
 * //       D: {}
 * //     },
 * //     C: {}
 * //   }
 * // }
 * 
 * Time: O(V + E), Space: O(V)
 */

// ============================================================
// 8. calculateDepth(tree)
// ============================================================

/**
 * Calculates maximum depth of tree (longest root-to-leaf path)
 * 
 * Depth is measured in NODES, not edges:
 * - Single node: depth 1
 * - A->B: depth 2
 * - A->B->C: depth 3
 * 
 * @param {object} tree - Tree structure from buildTree()
 * 
 * @returns {number} Maximum depth (node count)
 * 
 * @example
 * const depth = calculateDepth({
 *   A: {
 *     B: {
 *       D: {}
 *     },
 *     C: {}
 *   }
 * });
 * // Returns: 3 (path A->B->D)
 * 
 * @example
 * const depth = calculateDepth({
 *   A: {}
 * });
 * // Returns: 1 (just root)
 * 
 * Time: O(V), Space: O(height)
 * 
 * Algorithm:
 * 1. If leaf (no children), return 1
 * 2. Else return 1 + max(children depths)
 */

// ============================================================
// 9. POST /bfhl ENDPOINT
// ============================================================

/**
 * Main API endpoint for processing graph data
 * 
 * HTTP Method: POST
 * URL: http://localhost:3000/bfhl
 * Headers: Content-Type: application/json
 * 
 * Request Body:
 * {
 *   "data": [
 *     "A->B",
 *     "A->C",
 *     "B->D",
 *     ...
 *   ]
 * }
 * 
 * Response Body:
 * {
 *   "user_id": "YogaVarshitha_24042026",
 *   "email_id": "yoga.varshitha@example.com",
 *   "college_roll_number": "RA2011003020002",
 *   "hierarchies": [
 *     {
 *       "root": "A",
 *       "tree": {...},           // Present always
 *       "depth": 3,              // Present if no cycle
 *       "has_cycle": true        // Present if cycle detected
 *     }
 *   ],
 *   "invalid_entries": [...],
 *   "duplicate_edges": [...],
 *   "summary": {
 *     "total_trees": 1,
 *     "total_cycles": 0,
 *     "largest_tree_root": "A"
 *   }
 * }
 * 
 * Processing Flow:
 * 1. Validate all inputs
 * 2. Remove duplicates
 * 3. Build graph
 * 4. Detect cycles
 * 5. Find roots
 * 6. For each root:
 *    a. Build tree
 *    b. Calculate depth (if no cycle)
 * 7. Determine largest tree
 * 8. Assemble response
 * 
 * Time Complexity: O(V + E)
 * Space Complexity: O(V + E)
 * Response Time Target: <3 seconds
 * 
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * 
 * Error Handling:
 * - 200: Success
 * - 400: Invalid request (malformed JSON, etc)
 * - 500: Server error (rare)
 */

// ============================================================
// EXAMPLE USAGE FLOW
// ============================================================

/**
 * Complete flow example:
 * 
 * 1. Input validation:
 *    validateInput(['A->B', 'hello', 'B->C'])
 *    Returns: validEntries=['A->B', 'B->C'], invalidEntries=['hello']
 * 
 * 2. Remove duplicates:
 *    removeDuplicates(['A->B', 'B->C'])
 *    Returns: uniqueEntries=['A->B', 'B->C'], duplicates=[]
 * 
 * 3. Build graph:
 *    buildGraph(['A->B', 'B->C'])
 *    Returns:
 *      graph: {A: [B], B: [C]}
 *      parentMap: {B: A, C: B}
 * 
 * 4. Detect cycle:
 *    detectCycle({A: [B], B: [C]})
 *    Returns: false
 * 
 * 5. Find roots:
 *    findRoots({A: [B], B: [C]}, {B: A, C: B}, false)
 *    Returns: [A]
 * 
 * 6. Build tree:
 *    buildTree('A', {A: [B], B: [C]})
 *    Returns: {A: {B: {C: {}}}}
 * 
 * 7. Calculate depth:
 *    calculateDepth({A: {B: {C: {}}}})
 *    Returns: 3
 * 
 * 8. Summary:
 *    total_trees: 1
 *    total_cycles: 0
 *    largest_tree_root: A
 */

// ============================================================
// PERFORMANCE CHARACTERISTICS
// ============================================================

/**
 * Time Complexities:
 * 
 * validateInput:      O(n)    - single pass through entries
 * removeDuplicates:   O(n)    - single pass with Set lookup
 * buildGraph:         O(n)    - single pass through edges
 * detectCycle:        O(V+E)  - DFS traversal
 * findRoots:          O(n)    - single pass through nodes
 * buildTree:          O(V+E)  - DFS traversal
 * calculateDepth:     O(V)    - single DFS traversal
 * Total:              O(V+E)  - linear in graph size
 * 
 * Space Complexities:
 * 
 * Algorithms:         O(V+E)  - graph and maps
 * Recursion Stack:    O(V)    - max recursion depth
 * Total:              O(V+E)
 * 
 * Constraints:
 * - Max edges: 50
 * - Max nodes: ~100 (worst case, single chain)
 * - Response time: <3 seconds (easily achieved)
 */

// ============================================================

module.exports = {
  // Functions exported for testing
  validateInput: require('./server').validateInput,
  removeDuplicates: require('./server').removeDuplicates,
  buildGraph: require('./server').buildGraph,
  detectCycle: require('./server').detectCycle,
  buildTree: require('./server').buildTree,
  calculateDepth: require('./server').calculateDepth
};
