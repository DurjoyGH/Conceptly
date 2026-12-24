#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with checking every element, for every rotation and every target near the values.
int main() {
    Random random(16);
    for (int round = 0; round < 1500; ++round) {
        std::vector<int> nums = random.ints(random.between(0, 9), -10, 10);
        std::sort(nums.begin(), nums.end());
        nums.erase(std::unique(nums.begin(), nums.end()), nums.end());
        const int size = static_cast<int>(nums.size());
        if (size > 0) std::rotate(nums.begin(), nums.begin() + random.between(0, size - 1), nums.end());

        for (int target = -11; target <= 11; ++target) {
            const auto found = std::find(nums.begin(), nums.end(), target);
            const int expected = found == nums.end() ? -1 : static_cast<int>(found - nums.begin());
            CHECK(searchRotated(nums, target) == expected);
        }
    }

    CHECK(searchRotated({}, 1) == -1);
    CHECK(searchRotated({3, 1}, 1) == 1);
    CHECK(searchRotated({2147483647, -2147483647 - 1, 0}, -2147483647 - 1) == 1);
}
