#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

/** Tries every possible number of each coin, one denomination after another. Returns 1000 when nothing fits. */
int tryAll(const std::vector<int>& coins, std::size_t index, int left) {
    if (left == 0) return 0;
    if (index == coins.size()) return 1000;
    int best = 1000;
    for (int used = 0; used * coins[index] <= left; ++used) {
        best = std::min(best, used + tryAll(coins, index + 1, left - used * coins[index]));
    }
    return best;
}

int main() {
    Random random(27);
    for (int round = 0; round < 3000; ++round) {
        const std::vector<int> coins = random.ints(random.between(0, 4), 1, 12);
        const int amount = random.between(0, 30);
        const int expected = tryAll(coins, 0, amount);
        CHECK(fewestCoins(coins, amount) == (expected >= 1000 ? -1 : expected));
    }

    CHECK(fewestCoins({}, 0) == 0);
    CHECK(fewestCoins({}, 5) == -1);
    CHECK(fewestCoins({4, 5}, 7) == -1);
    CHECK(fewestCoins({5, 10, 20, 25}, 40) == 2);
    CHECK(fewestCoins({1}, 10000) == 10000);
    CHECK(fewestCoins({2147483647, 3}, 9) == 3);
    CHECK(fewestCoins({0, -2, 3}, 9) == 3);
    CHECK(fewestCoins({3}, -1) == -1);
}
