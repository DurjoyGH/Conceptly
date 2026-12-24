#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

template <typename Action>
bool throwsOutOfRange(Action action) {
    try {
        action();
    } catch (const std::out_of_range&) {
        return true;
    }
    return false;
}

// Compares every operation with a plain vector whose minimum is searched each time.
int main() {
    Random random(18);
    for (int round = 0; round < 300; ++round) {
        MinStack stack;
        std::vector<int> model;
        for (int step = 0; step < 60; ++step) {
            if (random.between(0, 99) < 55) {
                const int value = random.between(-3, 3);  // A small range gives many equal minimums.
                stack.push(value);
                model.push_back(value);
            } else if (model.empty()) {
                CHECK(throwsOutOfRange([&] { stack.pop(); }));
            } else {
                stack.pop();
                model.pop_back();
            }

            CHECK(stack.empty() == model.empty());
            if (model.empty()) {
                CHECK(throwsOutOfRange([&] { stack.top(); }));
                CHECK(throwsOutOfRange([&] { stack.getMin(); }));
            } else {
                CHECK(stack.top() == model.back());
                CHECK(stack.getMin() == *std::min_element(model.begin(), model.end()));
            }
        }
    }
}
