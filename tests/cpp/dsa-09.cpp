#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

using Groups = std::vector<std::vector<std::string>>;

// Joins a word to the first group whose first word sorts to the same letters.
Groups bruteForce(const std::vector<std::string>& words) {
    const auto sorted = [](std::string word) {
        std::sort(word.begin(), word.end());
        return word;
    };
    Groups groups;
    for (const std::string& word : words) {
        const auto match = std::find_if(groups.begin(), groups.end(), [&](const std::vector<std::string>& group) {
            return sorted(group.front()) == sorted(word);
        });
        if (match == groups.end()) groups.push_back({word});
        else match->push_back(word);
    }
    return groups;
}

int main() {
    Random random(9);
    for (int round = 0; round < 3000; ++round) {
        std::vector<std::string> words(random.between(0, 12));
        for (std::string& word : words) word = random.letters(random.between(0, 4), "abz");
        CHECK(groupAnagrams(words) == bruteForce(words));
    }
    CHECK(groupAnagrams({}).empty());
    CHECK((groupAnagrams({"", "", "a"}) == Groups{{"", ""}, {"a"}}));
    CHECK((groupAnagrams({"dog", "dog"}) == Groups{{"dog", "dog"}}));
    // Counts written as text without a separator would mix these two up.
    CHECK((groupAnagrams({"aaaaaaaaaaab", "abbbbbbbbbbb"}).size() == 2));
    CHECK((groupAnagrams({std::string(100, 'z'), std::string(99, 'z')}).size() == 2));
}
