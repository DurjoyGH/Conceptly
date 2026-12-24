#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <map>
#include <set>

/** Ties may be broken in any order, so compare the counts of the returned terms, not the terms. */
int main() {
    Random random(24);
    for (int round = 0; round < 3000; ++round) {
        std::vector<std::string> terms(random.between(0, 14));
        for (std::string& term : terms) term = random.letters(random.between(1, 2), "abc");
        const int k = random.between(0, 6);

        std::map<std::string, int> counts;
        for (const std::string& term : terms) ++counts[term];
        std::vector<int> expected;
        for (const auto& entry : counts) expected.push_back(entry.second);
        std::sort(expected.rbegin(), expected.rend());
        if (static_cast<int>(expected.size()) > k) expected.resize(k);

        const std::vector<std::string> result = topTerms(terms, k);
        CHECK(std::set<std::string>(result.begin(), result.end()).size() == result.size());
        std::vector<int> actual;
        for (const std::string& term : result) {
            CHECK(counts.count(term) == 1);
            actual.push_back(counts[term]);
        }
        CHECK(actual == expected);
    }

    CHECK((topTerms({"db", "api", "db", "git", "api", "db"}, 2) == std::vector<std::string>{"db", "api"}));
    CHECK(topTerms({"db"}, -1).empty());
    CHECK((topTerms({"db", "db"}, 5) == std::vector<std::string>{"db"}));
}
