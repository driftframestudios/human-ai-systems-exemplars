# PDF upload optimization

Reduce a PDF to its receiving byte budget while preserving labels and navigation.

Read the [skill contract](SKILL.md) for the steps and acceptance criteria.

## Concrete example

When an export doubles in size, rank its embedded images. Recover earlier JPEG streams where they encode the same pixels, then inspect the smallest interface labels before delivering the lighter copy.
