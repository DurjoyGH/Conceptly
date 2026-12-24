// Shared helpers for testing the C++ reference solutions.
// Each test includes this file first and then its solution, whose main() is renamed.
#pragma once

#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <random>
#include <string>
#include <vector>

#define CHECK(condition)                                                        \
    do {                                                                        \
        if (!(condition)) {                                                     \
            std::cerr << "Failed at line " << __LINE__ << ": " #condition "\n"; \
            std::exit(1);                                                       \
        }                                                                       \
    } while (false)

/** Seeded, so a failing case can be repeated. */
class Random {
public:
    explicit Random(unsigned seed) : engine_(seed) {}

    int between(int low, int high) { return std::uniform_int_distribution<int>(low, high)(engine_); }

    std::vector<int> ints(int count, int low, int high) {
        std::vector<int> values(count);
        for (int& value : values) value = between(low, high);
        return values;
    }

    std::string letters(int count, const std::string& alphabet) {
        std::string result;
        for (int i = 0; i < count; ++i) result += alphabet[between(0, static_cast<int>(alphabet.size()) - 1)];
        return result;
    }

private:
    std::mt19937 engine_;
};

