#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <deque>

// Builds a random tree by hanging each new node under a random free place.
const TreeNode* randomTree(Random& random, int size, std::deque<TreeNode>& storage) {
    for (int i = 0; i < size; ++i) {
        storage.push_back(TreeNode{random.between(-9, 9)});
        if (i == 0) continue;
        while (true) {
            TreeNode& parent = storage[random.between(0, i - 1)];
            const TreeNode*& place = random.between(0, 1) == 0 ? parent.left : parent.right;
            if (place != nullptr) continue;
            place = &storage.back();
            break;
        }
    }
    return storage.empty() ? nullptr : &storage.front();
}

void collect(const TreeNode* node, std::size_t level, std::vector<std::vector<int>>& levels) {
    if (node == nullptr) return;
    if (levels.size() == level) levels.emplace_back();
    levels[level].push_back(node->value);
    collect(node->left, level + 1, levels);
    collect(node->right, level + 1, levels);
}

// Compares with a depth-first walk that carries the level number.
int main() {
    Random random(20);
    for (int round = 0; round < 3000; ++round) {
        std::deque<TreeNode> storage;
        const TreeNode* root = randomTree(random, random.between(0, 14), storage);
        std::vector<std::vector<int>> expected;
        collect(root, 0, expected);
        CHECK(levelOrder(root) == expected);
    }
    CHECK(levelOrder(nullptr).empty());

    // A chain of 200,000 nodes must not need deep recursion.
    std::vector<TreeNode> chain(200000, TreeNode{1});
    for (std::size_t i = 0; i + 1 < chain.size(); ++i) chain[i].right = &chain[i + 1];
    CHECK(levelOrder(&chain[0]).size() == chain.size());
}
