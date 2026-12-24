#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

/** Collects the path from the root to the target, root first. */
bool pathTo(const Node* node, const Node* target, std::vector<const Node*>& path) {
    if (node == nullptr) return false;
    path.push_back(node);
    if (node == target || pathTo(node->left, target, path) || pathTo(node->right, target, path)) return true;
    path.pop_back();
    return false;
}

// Compares with the last shared node on the two paths from the root, in random trees.
int main() {
    Random random(22);
    for (int round = 0; round < 2000; ++round) {
        const int count = random.between(1, 12);
        std::vector<Node> nodes(count, Node{'x'});  // equal names, so only addresses can tell nodes apart
        for (int i = 1; i < count; ++i) {
            while (true) {
                Node& parent = nodes[random.between(0, i - 1)];
                const Node*& side = random.between(0, 1) == 0 ? parent.left : parent.right;
                if (side != nullptr) continue;
                side = &nodes[i];
                break;
            }
        }
        const Node* p = &nodes[random.between(0, count - 1)];
        const Node* q = &nodes[random.between(0, count - 1)];
        std::vector<const Node*> toP, toQ;
        CHECK(pathTo(&nodes[0], p, toP) && pathTo(&nodes[0], q, toQ));
        const Node* expected = nullptr;
        for (std::size_t i = 0; i < std::min(toP.size(), toQ.size()) && toP[i] == toQ[i]; ++i) expected = toP[i];
        CHECK(lowestCommonAncestor(&nodes[0], p, q) == expected);

        const Node stranger{'y'};
        CHECK(lowestCommonAncestor(&nodes[0], p, &stranger) == nullptr);
    }

    // A chain of 100,000 nodes would exhaust a recursive solution.
    std::vector<Node> chain(100000, Node{'c'});
    for (std::size_t i = 0; i + 1 < chain.size(); ++i) chain[i].left = &chain[i + 1];
    CHECK(lowestCommonAncestor(&chain[0], &chain[70000], &chain[99999]) == &chain[70000]);
    CHECK(lowestCommonAncestor(nullptr, &chain[0], &chain[1]) == nullptr);
}
