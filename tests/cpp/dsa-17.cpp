#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with marking visited nodes, for every list length and every possible back link.
int main() {
    CHECK(findCycleStart(nullptr) == nullptr);

    for (int size = 1; size <= 40; ++size) {
        for (int back = -1; back < size; ++back) {  // -1 means the list ends.
            std::vector<ListNode> nodes(size);
            for (int i = 0; i < size; ++i) {
                nodes[i].value = 7;  // Equal values on purpose, so only addresses can tell nodes apart.
                nodes[i].next = i + 1 < size ? &nodes[i + 1] : nullptr;
            }
            if (back >= 0) nodes[size - 1].next = &nodes[back];

            std::vector<bool> visited(size, false);
            const ListNode* expected = &nodes[0];
            while (expected != nullptr && !visited[expected - nodes.data()]) {
                visited[expected - nodes.data()] = true;
                expected = expected->next;
            }
            CHECK(findCycleStart(&nodes[0]) == expected);

            // The list must be unchanged.
            for (int i = 0; i + 1 < size; ++i) CHECK(nodes[i].next == &nodes[i + 1]);
            CHECK(nodes[size - 1].next == (back >= 0 ? &nodes[back] : nullptr));
        }
    }
}
