// Link / useRouter to get the current locale and route

import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, usePathname, useRouter, redirect } = createNavigation(routing);