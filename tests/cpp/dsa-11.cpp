#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <set>

// Checks every contiguous part of the string.
int bruteForce(const std::string& s) {
    int best = 0;
    for (std::size_t from = 0; from < s.size(); ++from) {
        for (std::size_t length = 1; from + length <= s.size(); ++length) {
            const std::string part = s.substr(from, length);
            if (std::set<char>(part.begin(), part.end()).size() == length) {
                best = std::max(best, static_cast<int>(length));
            }
        }
    }
    return best;
}

int main() {
    Random random(11);
    for (int round = 0; round < 4000; ++round) {
        const std::string s = random.letters(random.between(0, 12), "abcdef");
        CHECK(longestWithoutRepeat(s) == bruteForce(s));
    }
    CHECK(longestWithoutRepeat("") == 0);
    CHECK(longestWithoutRepeat("abba") == 2);
    CHECK(longestWithoutRepeat("aaaa") == 1);
    CHECK(longestWithoutRepeat("\xff\xfe\xff") == 2);

    std::string cycle;
    for (int i = 0; i < 100000; ++i) cycle += static_cast<char>(i % 256);
    CHECK(longestWithoutRepeat(cycle) == 256);
}
