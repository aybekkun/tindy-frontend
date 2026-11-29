// Базовые типы и контракты API, сгенерированные из публичной OpenAPI-схемы (@hey-api/openapi-ts)

export type {
  ApiErrorResponse,
  CertificateDto,
  CertificateVerifyDto,
  CourseDetailDto,
  CourseListItemDto,
  CourseProgramLessonDto,
  CourseProgressDto,
  CourseSectionDto,
  CursorPaginationMeta,
  EditorJsBlock,
  EditorJsDocument,
  HealthStatus,
  LandingCourseSummary,
  LandingPageDto,
  LandingSectionDto,
  LearningOverviewDto,
  LessonAttachmentDto,
  LessonDetailDto,
  LessonQuizStudentDto,
  LessonStudyStateDto,
  LivenessStatus,
  MessageResult,
  OffsetPaginationMeta,
  PaginationMeta,
  QuizAttemptDto,
  QuizResultBreakdownItem,
  ReadinessStatus,
  SessionDto,
  SiteSettingsDto,
  SubmitQuizAttemptInput,
  TeacherPublicDto,
  UpdateLessonStudyStateInput,
  UpdateMyProfileInput,
  UserDto as User,
} from "@/lib/api/generated/types.gen"

export type { RequestTelegramOtpResult } from "@/lib/auth-client"

import type {
  OffsetPaginationMeta,
  PaginationMeta,
  UserDto,
} from "@/lib/api/generated/types.gen"

export function isOffsetPaginationMeta(
  meta: PaginationMeta
): meta is OffsetPaginationMeta {
  return "page" in meta && "total" in meta && "totalPages" in meta
}

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
} as const

export type EditorJsQuizOption = {
  id: string
  text: string
}

export type Role = UserDto["role"]
