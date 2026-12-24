#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <numeric>

using Pairs = std::vector<std::pair<int, int>>;

// True when every module appears once and after everything it depends on.
bool isValid(const std::vector<int>& order, int n, const Pairs& pairs) {
    std::vector<int> position(n, -1);
    for (std::size_t i = 0; i < order.size(); ++i) position[order[i]] = static_cast<int>(i);
    if (static_cast<int>(order.size()) != n) return false;
    if (std::count(position.begin(), position.end(), -1) > 0) return false;
    return std::all_of(pairs.begin(), pairs.end(),
                       [&](const auto& pair) { return position[pair.second] < position[pair.first]; });
}

// Tries every permutation.
bool orderExists(int n, const Pairs& pairs) {
    std::vector<int> order(n);
    std::iota(order.begin(), order.end(), 0);
    do {
        if (isValid(order, n, pairs)) return true;
    } while (std::next_permutation(order.begin(), order.end()));
    return false;
}

int main() {
    Random random(30);
    int possible = 0;
    int impossible = 0;
    for (int round = 0; round < 3000; ++round) {
        const int n = random.between(1, 6);
        Pairs pairs(random.between(0, 7));
        for (auto& pair : pairs) pair = {random.between(0, n - 1), random.between(0, n - 1)};
        const std::vector<int> order = buildOrder(n, pairs);
        if (orderExists(n, pairs)) {
            CHECK(isValid(order, n, pairs));
            ++possible;
        } else {
            CHECK(order.empty());
            ++impossible;
        }
    }
    CHECK(possible > 300 && impossible > 300);

    CHECK(buildOrder(0, {}).empty());
    CHECK((buildOrder(1, {}) == std::vector<int>{0}));
    CHECK(buildOrder(1, {{0, 0}}).empty());
    CHECK((buildOrder(2, {{0, 1}, {0, 1}}) == std::vector<int>{1, 0}));
    CHECK(buildOrder(5, {{1, 0}, {2, 1}, {3, 2}, {1, 3}, {4, 3}}).empty());

    Pairs chain;
    for (int module = 1; module < 2000; ++module) chain.push_back({module - 1, module});
    CHECK(isValid(buildOrder(2000, chain), 2000, chain));
}
