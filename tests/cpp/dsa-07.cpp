#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with searching for another copy of every letter.
int main() {
    Random random(7);
    for (int round = 0; round < 10000; ++round) {
        const std::string text = random.letters(random.between(0, 9), "azbyc");
        int expected = -1;
        for (int i = 0; i < static_cast<int>(text.size()) && expected == -1; ++i) {
            if (text.find(text[i]) == text.rfind(text[i])) expected = i;
        }
        CHECK(firstUniqueIndex(text) == expected);
    }
    CHECK(firstUniqueIndex("") == -1);
    CHECK(firstUniqueIndex("aab") == 2);
    CHECK(firstUniqueIndex("zab") == 0);
    CHECK(firstUniqueIndex(std::string(99999, 'a') + "b") == 99999);
}
