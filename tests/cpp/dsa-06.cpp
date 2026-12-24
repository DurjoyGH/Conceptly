#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

std::vector<Node*> nodesOf(Node* head) {
    std::vector<Node*> nodes;
    for (Node* node = head; node != nullptr; node = node->next) nodes.push_back(node);
    return nodes;
}

// The reversed list must hold the very same nodes in the opposite order.
int main() {
    Random random(6);
    for (int round = 0; round < 1000; ++round) {
        Node* head = buildList(random.ints(random.between(0, 10), -9, 9));
        std::vector<Node*> expected = nodesOf(head);
        std::reverse(expected.begin(), expected.end());
        head = reverseList(head);
        CHECK(nodesOf(head) == expected);
        deleteList(head);
    }
    CHECK(reverseList(nullptr) == nullptr);

    Node* big = reverseList(buildList(std::vector<int>(100000, 1)));
    CHECK(nodesOf(big).size() == 100000);
    deleteList(big);

    // 1 -> 2 -> 3 -> 4 -> back to 2. The loop stops and returns the original head.
    Node nodes[4] = {{1}, {2}, {3}, {4}};
    for (int i = 0; i < 3; ++i) nodes[i].next = &nodes[i + 1];
    nodes[3].next = &nodes[1];
    CHECK(reverseList(&nodes[0]) == &nodes[0]);
}
