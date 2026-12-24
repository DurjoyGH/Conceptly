#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <set>

using Triplet = std::array<int, 3>;

// Checks every triplet of positions and removes repeats with a set.
std::set<Triplet> bruteForce(const std::vector<int>& nums) {
    std::set<Triplet> triplets;
    for (std::size_t i = 0; i < nums.size(); ++i) {
        for (std::size_t j = i + 1; j < nums.size(); ++j) {
            for (std::size_t k = j + 1; k < nums.size(); ++k) {
                if (static_cast<long long>(nums[i]) + nums[j] + nums[k] != 0) continue;
                Triplet triplet = {nums[i], nums[j], nums[k]};
                std::sort(triplet.begin(), triplet.end());
                triplets.insert(triplet);
            }
        }
    }
    return triplets;
}

int main() {
    Random random(13);
    for (int round = 0; round < 4000; ++round) {
        const std::vector<int> nums = random.ints(random.between(0, 12), -6, 6);
        const std::vector<Triplet> result = zeroSumTriplets(nums);
        const std::set<Triplet> expected = bruteForce(nums);
        // Equal sizes mean that no triplet was returned twice.
        CHECK(result.size() == expected.size());
        CHECK(std::set<Triplet>(result.begin(), result.end()) == expected);
    }
    CHECK(zeroSumTriplets({}).empty());
    CHECK(zeroSumTriplets({0}).empty());
    CHECK(zeroSumTriplets({1, -1}).empty());
    CHECK((zeroSumTriplets({0, 0, 0, 0, 0}) == std::vector<Triplet>{{0, 0, 0}}));
    // In 32 bits, -2^31 + -2^31 + 0 would wrap around to 0.
    const int lowest = -2147483647 - 1;
    CHECK(zeroSumTriplets({lowest, lowest, 0}).empty());
    CHECK(zeroSumTriplets(random.ints(3000, 1, 1000000)).empty());
    CHECK(zeroSumTriplets(std::vector<int>(3000, 0)).size() == 1);
}
