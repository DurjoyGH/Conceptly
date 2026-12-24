#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with trying every buying day and every later selling day.
int main() {
    Random random(4);
    for (int round = 0; round < 5000; ++round) {
        const std::vector<int> prices = random.ints(random.between(0, 8), 0, 15);
        int expected = 0;
        for (std::size_t buy = 0; buy < prices.size(); ++buy) {
            for (std::size_t sell = buy + 1; sell < prices.size(); ++sell) {
                expected = std::max(expected, prices[sell] - prices[buy]);
            }
        }
        CHECK(maxProfit(prices) == expected);
    }
    CHECK(maxProfit({}) == 0);
    CHECK(maxProfit({5}) == 0);
    CHECK(maxProfit({9, 1, 5}) == 4);
    CHECK(maxProfit({4, 9, 1, 3}) == 5);
    CHECK(maxProfit({0, 2147483647}) == 2147483647);
}
