#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

int depthByRecursion(const TreeNode* node) {
    if (node == nullptr) return 0;
    return 1 + std::max(depthByRecursion(node->left), depthByRecursion(node->right));
}

// Walks down from the root in random directions and hangs a node in the first free place.
void insertRandomly(TreeNode*& root, Random& random) {
    TreeNode** place = &root;
    while (*place != nullptr) place = random.between(0, 1) == 0 ? &(*place)->left : &(*place)->right;
    *place = new TreeNode{0, nullptr, nullptr};
}

int main() {
    Random random(8);
    for (int round = 0; round < 2000; ++round) {
        TreeNode* root = nullptr;
        const int count = random.between(0, 20);
        for (int i = 0; i < count; ++i) insertRandomly(root, random);
        CHECK(maxDepth(root) == depthByRecursion(root));
        deleteTree(root);
    }

    // A chain that leans right, to complement the left one in the solution.
    TreeNode* chain = nullptr;
    for (int i = 0; i < 100000; ++i) chain = new TreeNode{i, nullptr, chain};
    CHECK(maxDepth(chain) == 100000);
    deleteTree(chain);
}
