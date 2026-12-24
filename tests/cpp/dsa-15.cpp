#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <limits>

// Compares with a scan from left to right, on small ranges so duplicates are common.
int main() {
    Random random(15);
    for (int round = 0; round < 5000; ++round) {
        std::vector<int> nums = random.ints(random.between(0, 10), -4, 4);
        std::sort(nums.begin(), nums.end());
        const int target = random.between(-5, 5);
        std::vector<int> expected = {-1, -1};
        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
            if (nums[i] != target) continue;
            if (expected[0] == -1) expected[0] = i;
            expected[1] = i;
        }
        CHECK(findRange(nums, target) == expected);
    }

    const int largest = std::numeric_limits<int>::max();
    const int smallest = std::numeric_limits<int>::min();
    CHECK((findRange({smallest, 0, largest, largest}, largest) == std::vector<int>{2, 3}));
    CHECK((findRange({smallest, smallest, 0}, smallest) == std::vector<int>{0, 1}));
    CHECK((findRange(std::vector<int>(100000, 4), 4) == std::vector<int>{0, 99999}));
    CHECK((findRange({}, 4) == std::vector<int>{-1, -1}));
}
