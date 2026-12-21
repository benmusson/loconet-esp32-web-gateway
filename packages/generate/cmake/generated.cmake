set(GENERATED_CHECK_SCRIPT "${CMAKE_CURRENT_LIST_DIR}/checkGenerated.cmake")

# Add a target that runs on every build: it checks generated/ against the hash of its inputs, runs
# npm run generate when they differ, and copies the files the build uses into the build directory. The copies are
# the target's byproducts, so what depends on them rebuilds only when they change, and a clean never touches
# generated/.
#   NAME    The target's name.
#   ROOT    The repository root.
#   STAMPS  The stamps to check: api, web or both.
#   COPY    The files in generated/ the build uses.
#   OUTPUT  Where the copies go.
function(generated_check)
    cmake_parse_arguments(ARG "" "NAME;ROOT;OUTPUT" "STAMPS;COPY" ${ARGN})
    list(JOIN ARG_STAMPS "," stamps)
    list(JOIN ARG_COPY "," copies)
    list(TRANSFORM ARG_COPY PREPEND "${ARG_OUTPUT}/" OUTPUT_VARIABLE byproducts)
    add_custom_target(${ARG_NAME} ALL
        COMMAND "${CMAKE_COMMAND}" "-DROOT=${ARG_ROOT}" "-DSTAMPS=${stamps}" "-DCOPY=${copies}"
            "-DOUTPUT=${ARG_OUTPUT}" -P "${GENERATED_CHECK_SCRIPT}"
        BYPRODUCTS ${byproducts}
        COMMENT "Checking generated/ against its inputs"
        VERBATIM)
endfunction()
