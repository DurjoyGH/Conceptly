#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

bool same(const std::vector<Record>& a, const std::vector<Record>& b) {
    return std::equal(a.begin(), a.end(), b.begin(), b.end(),
                      [](const Record& x, const Record& y) { return x.key == y.key && x.name == y.name; });
}

/** Names number the records in input order, so a stable result can be told from an unstable one. */
void compare(const std::vector<int>& keys) {
    std::vector<Record> records;
    for (std::size_t i = 0; i < keys.size(); ++i) records.push_back({keys[i], std::to_string(i)});
    std::vector<Record> expected = records;
    std::stable_sort(expected.begin(), expected.end(), [](const Record& a, const Record& b) { return a.key < b.key; });
    stableSort(records);
    CHECK(same(records, expected));
}

// Compares keys and names with the library's stable sort.
int main() {
    Random random(26);
    for (int round = 0; round < 3000; ++round) compare(random.ints(random.between(0, 20), -3, 3));
    compare({2147483647, -2147483647 - 1, 0, 2147483647});
    compare(std::vector<int>(1000, 5));

    std::vector<int> descending(50000);
    for (int i = 0; i < 50000; ++i) descending[i] = (50000 - i) / 3;
    compare(descending);
}
