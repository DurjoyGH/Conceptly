#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <set>

// Builds arrays that keep the promise, in random order, and compares with counting every value.
int main() {
    Random random(28);
    for (int round = 0; round < 3000; ++round) {
        std::set<int> distinct;
        const int size = random.between(1, 8);
        while (static_cast<int>(distinct.size()) < size) distinct.insert(random.between(-20, 20));

        const int skipped = random.between(0, size - 1);
        std::vector<int> nums;
        int position = 0;
        for (const int value : distinct) {
            nums.push_back(value);
            if (position++ != skipped) nums.push_back(value);
        }
        for (std::size_t i = nums.size() - 1; i > 0; --i) {
            std::swap(nums[i], nums[random.between(0, static_cast<int>(i))]);
        }

        int expected = 0;
        for (const int value : nums) {
            if (std::count(nums.begin(), nums.end(), value) == 1) expected = value;
        }
        CHECK(findSingle(nums) == expected);
    }

    CHECK(findSingle({9}) == 9);
    CHECK(findSingle({4, 0, 4}) == 0);
    CHECK(findSingle({2147483647, -2147483647 - 1, 2147483647}) == -2147483647 - 1);
    CHECK(findSingle({}) == 0);
    CHECK(findSingle({5, 5, 5, 2}) == 7);  // the documented limit of the trick
}
