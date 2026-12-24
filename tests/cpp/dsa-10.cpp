#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Multiplies all other elements for each position, on inputs whose answers fit in an int.
std::vector<int> bruteForce(const std::vector<int>& nums) {
    std::vector<int> result;
    for (std::size_t i = 0; i < nums.size(); ++i) {
        long long product = 1;
        for (std::size_t j = 0; j < nums.size(); ++j) {
            if (j != i) product *= nums[j];
        }
        result.push_back(static_cast<int>(product));
    }
    return result;
}

int main() {
    Random random(10);
    for (int round = 0; round < 5000; ++round) {
        const std::vector<int> nums = random.ints(random.between(0, 9), -7, 7);
        CHECK(productExceptSelf(nums) == bruteForce(nums));
    }
    const int lowest = -2147483647 - 1;
    CHECK((productExceptSelf({7}) == std::vector<int>{1}));
    CHECK((productExceptSelf({12, 0}) == std::vector<int>{0, 12}));
    CHECK((productExceptSelf({100000, 100000, 0, 0}) == std::vector<int>{0, 0, 0, 0}));
    CHECK((productExceptSelf({0, 100000, 100000, 100000, 100000, 0}) == std::vector<int>(6, 0)));
    CHECK((productExceptSelf({65536, 65536}) == std::vector<int>{65536, 65536}));
    CHECK((productExceptSelf({65536, 32768, -1, -1}) == std::vector<int>{32768, 65536, lowest, lowest}));
    CHECK((productExceptSelf({lowest, 1}) == std::vector<int>{1, lowest}));
}
