#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <set>

// Compares with the subsets described by the binary numbers 0 to 2^n - 1.
int main() {
    for (int n = 0; n <= 8; ++n) {
        Flags flags;
        for (int i = 0; i < n; ++i) flags.push_back("flag-" + std::to_string(i));

        std::set<Flags> expected;
        for (int mask = 0; mask < (1 << n); ++mask) {
            Flags subset;
            for (int i = 0; i < n; ++i) {
                if (mask & (1 << i)) subset.push_back(flags[i]);
            }
            expected.insert(subset);
        }

        const std::vector<Flags> result = allCombinations(flags);
        CHECK(result.size() == expected.size());
        CHECK((std::set<Flags>(result.begin(), result.end()) == expected));
    }

    Flags sixteen;
    for (int i = 0; i < 16; ++i) sixteen.push_back(std::string(1, static_cast<char>('a' + i)));
    const std::vector<Flags> all = allCombinations(sixteen);
    CHECK(all.size() == 65536);
    std::size_t names = 0;
    for (const Flags& combination : all) names += combination.size();
    CHECK(names == 524288);
}
