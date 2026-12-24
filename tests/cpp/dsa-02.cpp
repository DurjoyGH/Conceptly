#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with sorting both strings, on a small alphabet so that matches are common.
int main() {
    Random random(2);
    for (int round = 0; round < 5000; ++round) {
        const std::string first = random.letters(random.between(0, 6), "abz");
        const std::string second = random.letters(random.between(0, 6), "abz");
        std::string sortedFirst = first;
        std::string sortedSecond = second;
        std::sort(sortedFirst.begin(), sortedFirst.end());
        std::sort(sortedSecond.begin(), sortedSecond.end());
        CHECK(isRearrangement(first, second) == (sortedFirst == sortedSecond));
    }
    CHECK(isRearrangement("", ""));
    CHECK(!isRearrangement("", "a"));
    CHECK(!isRearrangement("abc", "ab"));
    CHECK(!isRearrangement("ad", "bc"));
}
