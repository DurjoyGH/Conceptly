#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

bool contains(const std::string& part, const std::string& t) {
    return std::all_of(t.begin(), t.end(), [&](char c) {
        return std::count(part.begin(), part.end(), c) >= std::count(t.begin(), t.end(), c);
    });
}

// Tries all parts from short to long, and from left to right.
std::string bruteForce(const std::string& s, const std::string& t) {
    for (std::size_t length = 1; length <= s.size(); ++length) {
        for (std::size_t from = 0; from + length <= s.size(); ++from) {
            const std::string part = s.substr(from, length);
            if (contains(part, t)) return part;
        }
    }
    return "";
}

int main() {
    Random random(35);
    for (int round = 0; round < 4000; ++round) {
        const std::string s = random.letters(random.between(0, 12), "abcd");
        const std::string t = random.letters(random.between(1, 4), "abc");
        CHECK(minimumWindow(s, t) == bruteForce(s, t));
    }
    CHECK(minimumWindow("abc", "").empty());
    CHECK(minimumWindow("", "a").empty());
    CHECK(minimumWindow("ab", "aa").empty());
    CHECK(minimumWindow("ab", "abab").empty());
    CHECK(minimumWindow("aA", "A") == "A");
    CHECK(minimumWindow("abbaac", "aab") == "baa");
    CHECK(minimumWindow("x\xff\xfey", "\xfe\xff") == "\xff\xfe");

    const std::string half(50000, 'a');
    CHECK(minimumWindow(half + "b" + half, half + "b").size() == 50001);
}
