#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with cleaning the sentence and reversing it.
int main() {
    Random random(3);
    for (int round = 0; round < 5000; ++round) {
        const std::string sentence = random.letters(random.between(0, 7), "aAbB1 ,");
        std::string cleaned;
        for (char c : sentence) {
            if (c == ' ' || c == ',') continue;
            cleaned += c == 'A' ? 'a' : c == 'B' ? 'b' : c;
        }
        const std::string reversed(cleaned.rbegin(), cleaned.rend());
        CHECK(isPalindrome(sentence) == (cleaned == reversed));
    }
    CHECK(isPalindrome(""));
    CHECK(isPalindrome("?! ."));
    CHECK(!isPalindrome("0P"));
    CHECK(!isPalindrome("a1, 2a"));
    CHECK(isPalindrome("\xC3\xA9 a \xC3"));  // bytes outside ASCII are skipped safely
    CHECK(isPalindrome(std::string(200000, 'x') + "!"));
}
