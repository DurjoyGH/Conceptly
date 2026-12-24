#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Tries every way to cut the text.
bool bruteForce(const std::string& text, const std::vector<std::string>& dictionary) {
    if (text.empty()) return true;
    for (const std::string& word : dictionary) {
        if (word.empty() || text.compare(0, word.size(), word) != 0) continue;
        if (bruteForce(text.substr(word.size()), dictionary)) return true;
    }
    return false;
}

int main() {
    Random random(32);
    int yes = 0;
    int no = 0;
    for (int round = 0; round < 4000; ++round) {
        std::vector<std::string> dictionary(random.between(0, 4));
        for (std::string& word : dictionary) word = random.letters(random.between(0, 4), "ab");
        const std::string text = random.letters(random.between(0, 11), "ab");
        const bool expected = bruteForce(text, dictionary);
        CHECK(canSplit(text, dictionary) == expected);
        ++(expected ? yes : no);
    }
    CHECK(yes > 400 && no > 400);

    CHECK(canSplit("", {}));
    CHECK(!canSplit("a", {}));
    CHECK(!canSplit("a", {""}));
    CHECK(canSplit("teamsend", {"team", "teams", "send"}));
    CHECK(!canSplit("datalogs", {"log", "login", "data"}));

    // The input that makes the brute force try every split.
    std::vector<std::string> runs;
    for (int length = 1; length <= 299; ++length) runs.push_back(std::string(length, 'a'));
    CHECK(!canSplit(std::string(299, 'a') + "b", runs));
    CHECK(canSplit(std::string(300, 'a'), runs));
}
