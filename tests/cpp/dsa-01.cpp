#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with checking every pair, on arrays built to hold exactly one valid pair.
int main() {
    Random random(1);
    int tested = 0;
    while (tested < 3000) {
        const std::vector<int> nums = random.ints(random.between(2, 9), -12, 12);
        const int target = random.between(-24, 24);
        std::vector<std::vector<int>> pairs;
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            for (int j = i + 1; j < static_cast<int>(nums.size()); ++j) {
                if (nums[i] + nums[j] == target) pairs.push_back({i, j});
            }
        }
        if (pairs.size() > 1) continue;
        const std::vector<int> expected = pairs.empty() ? std::vector<int>{} : pairs[0];
        CHECK(findPair(nums, target) == expected);
        ++tested;
    }
    CHECK((findPair({2147483647, -2147483647 - 1, 5}, -1) == std::vector<int>{0, 1}));
    CHECK((findPair({4, 6, 4}, 8) == std::vector<int>{0, 2}));
}
