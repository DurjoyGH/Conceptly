#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <deque>

// Applies the definition directly: compares a node with every value in both of its subtrees.
bool allBelow(const TreeNode* node, int limit) {
    return node == nullptr || (node->value < limit && allBelow(node->left, limit) && allBelow(node->right, limit));
}

bool allAbove(const TreeNode* node, int limit) {
    return node == nullptr || (node->value > limit && allAbove(node->left, limit) && allAbove(node->right, limit));
}

bool fitsDefinition(const TreeNode* node) {
    return node == nullptr || (allBelow(node->left, node->value) && allAbove(node->right, node->value) &&
                               fitsDefinition(node->left) && fitsDefinition(node->right));
}

// Inserts like a search tree, so that valid trees are common. Equal values go to the right.
void insert(std::deque<TreeNode>& storage, int value) {
    storage.push_back(TreeNode{value});
    if (storage.size() == 1) return;
    TreeNode* node = &storage.front();
    while (true) {
        const TreeNode*& place = value < node->value ? node->left : node->right;
        if (place == nullptr) {
            place = &storage.back();
            return;
        }
        node = const_cast<TreeNode*>(place);
    }
}

int main() {
    Random random(21);
    int valid = 0;
    int invalid = 0;
    for (int round = 0; round < 6000; ++round) {
        std::deque<TreeNode> storage;
        const int size = random.between(0, 9);
        for (int i = 0; i < size; ++i) insert(storage, random.between(-20, 20));
        if (size > 0 && random.between(0, 1) == 0) {
            storage[random.between(0, size - 1)].value += random.between(-6, 6);  // Often breaks the order.
        }
        const TreeNode* root = storage.empty() ? nullptr : &storage.front();
        const bool expected = fitsDefinition(root);
        CHECK(isSearchTree(root) == expected);
        ++(expected ? valid : invalid);
    }
    CHECK(valid > 500 && invalid > 500);

    const int smallest = std::numeric_limits<int>::min();
    const int largest = std::numeric_limits<int>::max();
    const TreeNode low{smallest};
    const TreeNode high{largest};
    const TreeNode middle{0, &low, &high};
    CHECK(isSearchTree(&low));
    CHECK(isSearchTree(&high));
    CHECK(isSearchTree(&middle));

    const TreeNode twins{smallest, &low, nullptr};
    CHECK(!isSearchTree(&twins));
    const TreeNode twinsRight{largest, nullptr, &high};
    CHECK(!isSearchTree(&twinsRight));
}
