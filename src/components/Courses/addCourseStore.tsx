import { Store } from "@tanstack/store";

export type CartCourse = {
    id: number;
    userId: string;
    course_id: number;
    rate_id?: number | null;
    needsRate?: boolean; // the service has rates and none is chosen, so it cannot be paid yet
    course: {
        id: number;
        image: string;
        course_name: string;
        description: string;
        duration: number;
        price: number; // of the chosen rate
        rate_label?: string | null;
        rates?: { id: number; label: string; price: number }[];
        user?: { name: string };
    };
};

export type CoursesState = {
    cart: CartCourse[];
};

export const CourseStore = new Store<CoursesState>({
    cart: [],
});

export const courseActions = {
    setCart: (items: CartCourse[]) => {
        CourseStore.setState(() => ({
            cart: items,
        }));
    },

    // Adds the service, or replaces it when only its rate changed.
    putInCart: (item: CartCourse) => {
        CourseStore.setState((state) => {
            const same = (c: CartCourse) => c.course.id === item.course.id;
            return {
                cart: state.cart.some(same)
                    ? state.cart.map((c) => (same(c) ? item : c))
                    : [...state.cart, item],
            };
        });
    },

    // course id ke base pe remove
    removeFromCart: (courseId: number) => {
        CourseStore.setState((state) => ({
            cart: state.cart.filter(
                (c) => c.course.id !== courseId
            ),
        }));
    },
    removeAllCart: () => {
        CourseStore.setState(() => ({
            cart: [],
        }));
    },
};
